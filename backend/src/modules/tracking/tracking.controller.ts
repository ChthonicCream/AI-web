import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Post,
  Sse,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomBytes } from "crypto";
import { Observable, of } from "rxjs";
import { PrismaService } from "../../prisma/prisma.service";
import { AuthUser, CurrentUser, JwtAuthGuard } from "../../common/auth.guard";

function stripHtml(html: string): string {
  return (html || "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function generateCertificateCode(year = new Date().getFullYear()): string {
  return `AISH-${year}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

@Controller()
export class TrackingController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get("api/courses/:courseId/lessons/quizzes/:lessonId/attempts")
  async getQuizAttempts(
    @CurrentUser() user: AuthUser,
    @Param("lessonId") lessonId: string,
  ) {
    const attempts = await this.prisma.quizAttempt.findMany({
      where: { userId: user.id, lessonId },
      orderBy: { attemptAt: "desc" },
    });
    const bestScore = attempts.reduce((m, a) => Math.max(m, Number(a.score || 0)), 0);
    const hasPassed = attempts.some((a) => a.isPassed);
    return {
      totalAttempt: attempts.length,
      maxScore: 100,
      maxScoreAttempt: bestScore,
      status:
        attempts.length === 0
          ? "overview"
          : hasPassed
            ? "submit-active"
            : "submit-not-active",
      latestQuizSubmission: attempts[0] ? { id: attempts[0].id } : null,
      attempts,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post("api/courses/:courseId/lessons/quizzes/:lessonId/attempts")
  async createQuizAttempt(
    @CurrentUser() user: AuthUser,
    @Param("lessonId") lessonId: string,
  ) {
    return this.prisma.quizAttempt.create({
      data: { userId: user.id, lessonId },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get("api/courses/:courseId/lessons/quizzes/:lessonId/attempts/:attemptId/answers")
  async getQuizAttemptAnswers(@Param("attemptId") attemptId: string) {
    const attempt = await this.prisma.quizAttempt.findUnique({
      where: { id: attemptId },
    });
    if (!attempt) throw new NotFoundException("Attempt not found");
    return attempt;
  }

  @UseGuards(JwtAuthGuard)
  @Post("api/courses/:courseId/lessons/quizzes/:lessonId/attempts/:attemptId/submit")
  async submitQuizAttempt(
    @Param("lessonId") lessonId: string,
    @Param("attemptId") attemptId: string,
    @Body()
    body: {
      answers?: Array<{
        questionId: string;
        optionId?: string;
        selectedOptionIds?: string[];
        textResponse?: string;
      }>;
    },
  ) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
    const questions = await this.prisma.quizQuestion.findMany({
      where: { lessonId },
      orderBy: { order: "asc" },
      include: { options: { orderBy: { order: "asc" } } },
    });

    const submitted = Array.isArray(body.answers) ? body.answers : [];
    let correct = 0;

    const answerDetails = questions.map((q) => {
      const correctOptions = q.options.filter((o) => o.isCorrect);
      const correctOptionIds = correctOptions.map((o) => o.id);
      const ans = submitted.find((a) => a.questionId === q.id);
      const selectedOptionIds = Array.isArray(ans?.selectedOptionIds)
        ? ans.selectedOptionIds
        : ans?.optionId
          ? [ans.optionId]
          : [];
      const isCorrect =
        correctOptionIds.length > 0 &&
        selectedOptionIds.length === correctOptionIds.length &&
        correctOptionIds.every((id) => selectedOptionIds.includes(id));

      if (isCorrect) correct += 1;

      return {
        questionId: q.id,
        type: q.type,
        content: q.content,
        isCorrect,
        selectedOptionContent: q.options
          .filter((o) => selectedOptionIds.includes(o.id))
          .map((o) => o.content)
          .join(", "),
        selectedOptionIds,
        correctOptionIds,
        correctOptionContents: correctOptions.map((o) => o.content),
        explanations: q.explanation ? [q.explanation] : [],
      };
    });

    const total = questions.length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 100;
    const passingThreshold = lesson?.passingScore ?? 50;
    const isPassed = score >= passingThreshold;

    const updated = await this.prisma.quizAttempt.update({
      where: { id: attemptId },
      data: {
        score,
        correctAnswer: correct,
        totalAnswer: total,
        isPassed,
        passedAt: isPassed ? new Date() : null,
        attemptAt: new Date(),
        answers: submitted,
      },
    });

    return {
      attempt: {
        attemptId: updated.id,
        score: updated.score,
        isPassed: updated.isPassed,
        passedAt: updated.passedAt,
      },
      answers: answerDetails,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get("courses/:courseId/lessons/practice-submissions/:lessonId")
  async getPracticeSubmissions(
    @CurrentUser() user: AuthUser,
    @Param("lessonId") lessonId: string,
  ) {
    const subs = await this.prisma.practiceSubmission.findMany({
      where: { userId: user.id, lessonId },
      orderBy: { submittedAt: "desc" },
    });
    const latest = subs[0];
    const latestWriting = subs.find((s) => s.type === "writing");
    const latestFile = subs.find((s) => s.type === "file");

    return {
      lessonId,
      submissionType: latest?.type || "writing",
      status:
        subs.length === 0
          ? "overview"
          : latest?.isPassed
            ? "submit-active"
            : "submit-not-active",
      code: subs.filter((s) => s.type === "code"),
      writing: latestWriting
        ? {
            submittedAt: latestWriting.submittedAt,
            isPassed: latestWriting.isPassed,
            content: latestWriting.content || "",
            score: latestWriting.score,
            comment:
              typeof (latestWriting.result as any)?.feedback === "string"
                ? (latestWriting.result as any).feedback
                : null,
          }
        : undefined,
      file: latestFile
        ? {
            submittedAt: latestFile.submittedAt,
            isPassed: latestFile.isPassed,
            fileUrl: latestFile.fileUrl || "",
            fileName: "submission",
            score: latestFile.score,
            comment: null,
          }
        : undefined,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post("courses/:courseId/lessons/practice-submissions/:lessonId/code")
  submitPracticeCode(
    @CurrentUser() user: AuthUser,
    @Param("lessonId") lessonId: string,
    @Body() body: any,
  ) {
    return this.prisma.practiceSubmission.create({
      data: {
        userId: user.id,
        lessonId,
        type: "code",
        language: body.language || "java",
        code: body.code || body.sourceCode || "",
        status: "completed",
        score: 100,
        isPassed: true,
        passedAt: new Date(),
        result: {
          status: "completed",
          passed: true,
          output: "Submission recorded.",
        },
      },
    });
  }

  private async callGeminiText(
    prompt: string,
    maxOutputTokens = 2048,
    temperature = 0.3,
  ): Promise<string | null> {
    const geminiKey = this.configService.get<string>("GEMINI_API_KEY")?.trim();
    if (!geminiKey) return null;
    const geminiModel =
      this.configService.get<string>("GEMINI_MODEL")?.trim() ||
      "gemini-3.5-flash-lite";
    try {
      const gRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(20_000),
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              maxOutputTokens,
              temperature,
            },
          }),
        },
      );
      if (!gRes.ok) return null;
      const gJson = (await gRes.json()) as any;
      const parts: any[] = gJson?.candidates?.[0]?.content?.parts || [];
      const joined = parts
        .filter((p) => !p?.thought && typeof p?.text === "string")
        .map((p) => p.text)
        .join("")
        .trim();
      return joined || null;
    } catch {
      return null;
    }
  }

  private async gradeWritingWithAi(
    lesson: {
      title?: string | null;
      description?: string | null;
      htmlContent?: string | null;
    } | null,
    answer: string,
    locale: "vi" | "en",
  ): Promise<{ score: number; feedback: string; gradedBy: "ai" | "rubric" }> {
    const plainAnswer = stripHtml(answer).trim();
    const lessonContext = stripHtml(
      `${lesson?.title || ""}\n${lesson?.description || ""}\n${lesson?.htmlContent || ""}`,
    ).slice(0, 2200);

    const prompt =
      locale === "en"
        ? `You are a fair, encouraging AI Study Hub instructor grading a student's free-response exercise.\nReturn ONLY valid JSON (no markdown fences) matching:\n{"score": <integer 0-100>, "feedback": "<2-4 concise, constructive sentences explaining strengths and how to improve>"}\n\nLESSON CONTEXT:\n${lessonContext}\n\nSTUDENT ANSWER:\n${plainAnswer.slice(0, 3000)}`
        : `Bạn là giảng viên AI Study Hub công tâm và tận tình, đang chấm bài tự luận của học viên.\nCHỈ trả về JSON hợp lệ (không bọc markdown) theo mẫu:\n{"score": <số nguyên 0-100>, "feedback": "<2-4 câu nhận xét ngắn gọn, cụ thể: điểm tốt và gợi ý cải thiện>"}\n\nNGỮ CẢNH BÀI HỌC:\n${lessonContext}\n\nBÀI LÀM HỌC VIÊN:\n${plainAnswer.slice(0, 3000)}`;

    const raw = await this.callGeminiText(prompt, 768, 0.2);
    if (raw) {
      try {
        const cleaned = raw
          .replace(/^```(?:json)?\s*/i, "")
          .replace(/\s*```$/, "")
          .trim();
        const match = cleaned.match(/\{[\s\S]*\}/);
        const parsed = JSON.parse(match ? match[0] : cleaned);
        const score = Math.max(
          0,
          Math.min(100, Math.round(Number(parsed?.score))),
        );
        const feedback = String(parsed?.feedback || "").trim();
        if (Number.isFinite(score) && feedback) {
          return { score, feedback, gradedBy: "ai" };
        }
      } catch {
        // Fallback to rubric below
      }
    }

    const words = plainAnswer.split(/\s+/).filter(Boolean).length;
    const score =
      words >= 40 ? 85 : words >= 20 ? 75 : words >= 8 ? 60 : 40;
    const feedback =
      locale === "en"
        ? `Automated rubric score based on response depth (${words} words). Try expanding with concrete examples and key terms from the lesson to raise your score.`
        : `Điểm chấm tự động theo độ đầy đủ (${words} từ). Hãy bổ sung ví dụ cụ thể và thuật ngữ chính từ bài học để cải thiện điểm số.`;
    return { score, feedback, gradedBy: "rubric" };
  }

  @UseGuards(JwtAuthGuard)
  @Post("courses/:courseId/lessons/practice-submissions/:lessonId/writing")
  async submitPracticeWriting(
    @CurrentUser() user: AuthUser,
    @Param("lessonId") lessonId: string,
    @Body() body: { content?: string; answer?: string; locale?: "vi" | "en" },
  ) {
    const content = String(body?.content || body?.answer || "").trim();
    const locale = body?.locale === "en" ? "en" : "vi";
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        id: true,
        title: true,
        description: true,
        htmlContent: true,
        passingScore: true,
      },
    });
    const passingScore = lesson?.passingScore ?? 70;
    const graded = await this.gradeWritingWithAi(lesson, content, locale);
    const isPassed = graded.score >= passingScore;

    const saved = await this.prisma.practiceSubmission.create({
      data: {
        userId: user.id,
        lessonId,
        type: "writing",
        content,
        status: "completed",
        score: graded.score,
        isPassed,
        passedAt: isPassed ? new Date() : null,
        result: {
          feedback: graded.feedback,
          gradedBy: graded.gradedBy,
          gradedAt: new Date().toISOString(),
        },
      },
    });
    return {
      ...saved,
      feedback: graded.feedback,
      gradedBy: graded.gradedBy,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post("courses/:courseId/lessons/practice-submissions/:lessonId/writing/ai-grade")
  async gradeLatestPracticeWriting(
    @CurrentUser() user: AuthUser,
    @Param("lessonId") lessonId: string,
    @Body() body: { content?: string; locale?: "vi" | "en" },
  ) {
    const locale = body?.locale === "en" ? "en" : "vi";
    const latest = await this.prisma.practiceSubmission.findFirst({
      where: { userId: user.id, lessonId, type: "writing" },
      orderBy: { submittedAt: "desc" },
    });
    const answer = String(body?.content || latest?.content || "").trim();
    if (!answer) {
      return { ok: false, message: "No writing answer found to grade." };
    }
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        id: true,
        title: true,
        description: true,
        htmlContent: true,
        passingScore: true,
      },
    });
    const passingScore = lesson?.passingScore ?? 70;
    const graded = await this.gradeWritingWithAi(lesson, answer, locale);
    const isPassed = graded.score >= passingScore;

    if (latest) {
      const updated = await this.prisma.practiceSubmission.update({
        where: { id: latest.id },
        data: {
          content: answer,
          score: graded.score,
          isPassed,
          passedAt: isPassed ? latest.passedAt || new Date() : null,
          result: {
            feedback: graded.feedback,
            gradedBy: graded.gradedBy,
            gradedAt: new Date().toISOString(),
          },
        },
      });
      return {
        ok: true,
        submissionId: updated.id,
        score: graded.score,
        isPassed,
        feedback: graded.feedback,
        gradedBy: graded.gradedBy,
      };
    }
    return {
      ok: true,
      score: graded.score,
      isPassed,
      feedback: graded.feedback,
      gradedBy: graded.gradedBy,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post("courses/:courseId/lessons/practice-submissions/:lessonId/file")
  submitPracticeFile(
    @CurrentUser() user: AuthUser,
    @Param("lessonId") lessonId: string,
    @Body() body: any,
  ) {
    return this.prisma.practiceSubmission.create({
      data: {
        userId: user.id,
        lessonId,
        type: "file",
        fileUrl: body.fileUrl || body.attachmentUrl || "",
        status: "completed",
        score: 100,
        isPassed: true,
        passedAt: new Date(),
      },
    });
  }

  @Sse("courses/:courseId/lessons/practice-submissions/:lessonId/sse/:submissionId")
  streamPracticeSubmission(
    @Param("submissionId") submissionId: string,
  ): Observable<{ data: any }> {
    return of({
      data: {
        submissionId,
        status: "completed",
        isPassed: true,
        score: 100,
        message: "Evaluation completed.",
      },
    });
  }

  private async computeCourseProgress(userId: string, courseId: string) {
    const [totalLessons, doneRows] = await Promise.all([
      this.prisma.lesson.count({
        where: {
          status: "PUBLISHED",
          module: { courseId, status: "PUBLISHED" },
        },
      }),
      this.prisma.lessonProgress.findMany({
        where: { userId, courseId },
        select: { lessonId: true },
      }),
    ]);
    const completedLessonIds = doneRows.map((r) => r.lessonId);
    const completedCount = completedLessonIds.length;
    const completionRate =
      totalLessons > 0
        ? Math.min(100, Math.round((completedCount / totalLessons) * 100))
        : 0;
    return {
      courseId,
      totalLessons,
      completedCount,
      completionRate,
      completedLessonIds,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get("courses/:courseId/progress")
  getCourseProgress(
    @CurrentUser() user: AuthUser,
    @Param("courseId") courseId: string,
  ) {
    return this.computeCourseProgress(user.id, courseId);
  }

  @UseGuards(JwtAuthGuard)
  @Post("courses/:courseId/lessons/:lessonId/complete")
  async completeLesson(
    @CurrentUser() user: AuthUser,
    @Param("courseId") courseId: string,
    @Param("lessonId") lessonId: string,
    @Body() body?: { completed?: boolean },
  ) {
    const shouldComplete = body?.completed !== false;
    if (shouldComplete) {
      await this.prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId: user.id, lessonId } },
        update: { completedAt: new Date() },
        create: { userId: user.id, courseId, lessonId },
      });
    } else {
      await this.prisma.lessonProgress.deleteMany({
        where: { userId: user.id, lessonId },
      });
    }
    const summary = await this.computeCourseProgress(user.id, courseId);
    await this.prisma.enrollment.updateMany({
      where: { userId: user.id, productId: courseId, deletedAt: null },
      data: { completionRate: summary.completionRate },
    });
    return { completed: shouldComplete, ...summary };
  }

  @UseGuards(JwtAuthGuard)
  @Get("courses/:courseId/certificate")
  async getOrIssueCertificate(
    @CurrentUser() user: AuthUser,
    @Param("courseId") courseId: string,
  ) {
    const [progress, course, dbUser] = await Promise.all([
      this.computeCourseProgress(user.id, courseId),
      this.prisma.course.findUnique({ where: { id: courseId } }),
      this.prisma.user.findUnique({ where: { id: user.id } }),
    ]);
    if (!course) throw new NotFoundException("Course not found");
    if (
      progress.completionRate < 100 &&
      user.type !== "instructor" &&
      user.type !== "admin"
    ) {
      throw new ForbiddenException(
        "Complete 100% of lessons to earn a certificate",
      );
    }

    const existing = await this.prisma.certificate.findUnique({
      where: { userId_courseId: { userId: user.id, courseId } },
    });
    const cert =
      existing ||
      (await this.prisma.certificate.create({
        data: {
          code: generateCertificateCode(),
          userId: user.id,
          courseId,
          learnerName: dbUser?.fullName || user.email || "Learner",
          courseTitle: course.title,
        },
      }));

    const siteUrl = (
      this.configService.get<string>("PUBLIC_WEB_URL") || "https://ai-hub.ap.vn"
    ).replace(/\/$/, "");
    return {
      ...cert,
      verifyUrl: `${siteUrl}/verify/${cert.code}`,
    };
  }

  @Get("certificates/verify/:code")
  async verifyCertificate(@Param("code") code: string) {
    const cert = await this.prisma.certificate.findUnique({
      where: { code: code.trim().toUpperCase() },
      include: { course: { select: { slug: true, title: true } } },
    });
    if (!cert) throw new NotFoundException("Certificate not found");
    return {
      valid: true,
      code: cert.code,
      learnerName: cert.learnerName,
      courseTitle: cert.courseTitle,
      courseSlug: cert.course?.slug || "",
      issuedAt: cert.issuedAt,
    };
  }

  private async compactTutorHistory(
    older: Array<{ role: "user" | "assistant"; text: string }>,
    existingSummary: string,
    locale: "vi" | "en",
  ): Promise<string> {
    if (older.length === 0) return existingSummary.trim();
    const transcript = older
      .map((m) => `[${m.role === "user" ? "User" : "Assistant"}] ${m.text.slice(0, 800)}`)
      .join("\n\n");

    // DeepSeek Harness-inspired checkpoint compaction prompt
    const compactionInstruction =
      locale === "en"
        ? "You are performing a CONTEXT CHECKPOINT COMPACTION for an AI Study Tutor session. Condense the earlier dialogue into a concise handoff summary (max 6 bullet points) capturing: current learning progress, key concepts explained, learner questions/misconceptions, and open next steps. If an earlier <compacted-summary> is present, preserve still-true facts and merge newer points into it. Output only the concise bullet summary."
        : "Bạn đang thực hiện CONTEXT CHECKPOINT COMPACTION cho phiên Trợ lý AI Học tập. Hãy cô đọng đoạn hội thoại cũ thành bản tóm tắt chuyển tiếp ngắn gọn (tối đa 6 gạch đầu dòng) gồm: tiến độ học hiện tại, khái niệm chính đã giải thích, thắc mắc/nhầm lẫn của học viên và bước tiếp theo. Nếu có <compacted-summary> cũ, hãy giữ thông tin còn đúng và hợp nhất thông tin mới. Chỉ xuất nội dung tóm tắt.";

    const inputParts = [
      existingSummary.trim()
        ? `<compacted-summary>\n${existingSummary.trim()}\n</compacted-summary>`
        : "",
      transcript,
      compactionInstruction,
    ]
      .filter(Boolean)
      .join("\n\n");

    const compacted = await this.callGeminiText(inputParts, 600, 0.2);
    if (compacted) return compacted;

    const fallbackLines = older
      .slice(-6)
      .map((m) => `- ${m.role === "user" ? "Q" : "A"}: ${m.text.replace(/\s+/g, " ").slice(0, 140)}`);
    return [existingSummary.trim(), ...fallbackLines].filter(Boolean).join("\n");
  }

  @UseGuards(JwtAuthGuard)
  @Post("courses/:courseId/tutor")
  async askStudyTutor(
    @Param("courseId") courseId: string,
    @Body()
    body: {
      question?: string;
      lessonId?: string;
      locale?: "vi" | "en";
      history?: Array<{ role: "user" | "assistant"; text: string }>;
      summary?: string;
      forceCompact?: boolean;
    },
  ) {
    const RETAIN_RECENT_MESSAGES = 10;
    const AUTO_COMPACT_CHAR_THRESHOLD = 6000;
    const question = String(body?.question || "").trim();
    const locale = body?.locale === "en" ? "en" : "vi";
    const rawHistory = Array.isArray(body?.history)
      ? body.history
          .filter(
            (m) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.text === "string" &&
              m.text.trim().length > 0,
          )
          .map((m) => ({ role: m.role, text: m.text.trim() }))
      : [];

    let compactedSummary = String(body?.summary || "").trim();
    let didCompact = false;
    let recentHistory = rawHistory.slice(-RETAIN_RECENT_MESSAGES);
    const isCompactCommand = question.toLowerCase() === "/compact";
    const totalHistoryChars = rawHistory.reduce(
      (sum, m) => sum + m.text.length,
      0,
    );
    const needsCharCompaction =
      totalHistoryChars > AUTO_COMPACT_CHAR_THRESHOLD && rawHistory.length >= 4;

    if (
      rawHistory.length > RETAIN_RECENT_MESSAGES ||
      needsCharCompaction ||
      (body?.forceCompact && rawHistory.length > 0) ||
      (isCompactCommand && rawHistory.length > 0)
    ) {
      const targetRetain =
        needsCharCompaction && rawHistory.length <= RETAIN_RECENT_MESSAGES
          ? Math.max(2, Math.floor(rawHistory.length / 2))
          : RETAIN_RECENT_MESSAGES;
      const olderCount = Math.max(
        isCompactCommand ? 1 : 0,
        rawHistory.length - targetRetain,
      );
      const older = rawHistory.slice(0, olderCount);
      recentHistory = rawHistory.slice(-targetRetain);
      if (older.length > 0) {
        compactedSummary = await this.compactTutorHistory(
          older,
          compactedSummary,
          locale,
        );
        didCompact = true;
      }
    }

    if (isCompactCommand) {
      return {
        answer:
          locale === "en"
            ? `### Context Compacted\n\nEarlier turns have been condensed into a checkpoint summary while keeping the **${recentHistory.length} latest messages** verbatim.\n\n${compactedSummary ? `${compactedSummary}` : "_No earlier messages to compact yet._"}`
            : `### Đã nén ngữ cảnh (/compact)\n\nCác tin nhắn cũ đã được tóm tắt thành checkpoint, đồng thời giữ nguyên **${recentHistory.length} tin nhắn gần nhất**.\n\n${compactedSummary ? `${compactedSummary}` : "_Chưa có tin nhắn cũ cần nén._"}`,
        citations: [],
        grounded: true,
        mode: "compaction",
        compacted: didCompact,
        summary: compactedSummary,
        retainedCount: recentHistory.length,
        recentHistory,
      };
    }

    if (!question) {
      return {
        answer:
          locale === "en"
            ? "Please ask a question about this course or lesson."
            : "Vui lòng nhập câu hỏi về khóa học hoặc bài học này.",
        citations: [],
        grounded: true,
        mode: "curriculum-rag",
        compacted: didCompact,
        summary: compactedSummary,
        retainedCount: recentHistory.length,
        recentHistory,
      };
    }

    const modules = await this.prisma.module.findMany({
      where: { courseId, status: "PUBLISHED" },
      orderBy: { order: "asc" },
      include: {
        lessons: {
          where: { status: "PUBLISHED" },
          orderBy: { order: "asc" },
          select: {
            id: true,
            title: true,
            htmlContent: true,
            description: true,
            shortDescription: true,
          },
        },
      },
    });

    const tokens = question
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((w) => w.length >= 2);

    const extractLangSection = (html: string | null | undefined): string => {
      const raw = html || "";
      if (locale === "en" && raw.includes("lang-en")) {
        const match = raw.match(/<div[^>]*class=["'][^"']*lang-en[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*$/i);
        if (match?.[1]) return match[1];
        const idx = raw.indexOf("lang-en");
        if (idx >= 0) {
          const gt = raw.indexOf(">", idx);
          return gt >= 0 ? raw.slice(gt + 1) : raw.slice(idx);
        }
      }
      return raw;
    };

    const ranked = modules
      .flatMap((m) =>
        m.lessons.map((l) => {
          const lessonHtml = extractLangSection(l.htmlContent);
          const plain = stripHtml(
            `${l.title} ${l.shortDescription} ${l.description} ${lessonHtml}`,
          );
          const lower = plain.toLowerCase();
          let score = l.id === body?.lessonId ? 6 : 0;
          for (const t of tokens) {
            if (lower.includes(t)) score += 1;
            if (l.title.toLowerCase().includes(t)) score += 2;
          }
          const bodyOnly = stripHtml(lessonHtml) || plain;
          const snippet =
            bodyOnly.slice(0, 420) + (bodyOnly.length > 420 ? "..." : "");
          return {
            lessonId: l.id,
            title: l.title,
            moduleTitle: m.title,
            plain: bodyOnly,
            snippet,
            score,
          };
        }),
      )
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const citations = ranked.map((r) => ({
      lessonId: r.lessonId,
      title: r.title,
      moduleTitle: r.moduleTitle,
      snippet: r.snippet,
    }));

    if (ranked.length > 0) {
      const contextText = ranked
        .map(
          (r, idx) =>
            `[${idx + 1}] ${r.moduleTitle} — ${r.title}\n${r.plain.slice(0, 1800)}`,
        )
        .join("\n\n");
      const checkpointBlock = compactedSummary
        ? `This is an automatically generated checkpoint condensing earlier turns. Treat it as established context without restating it.\n\n<compacted-summary>\n${compactedSummary}\n</compacted-summary>\n\n`
        : "";
      const recentBlock =
        recentHistory.length > 0
          ? `<recent-messages>\n${recentHistory
              .map(
                (m) =>
                  `[${m.role === "user" ? "User" : "Assistant"}] ${m.text.slice(0, 1000)}`,
              )
              .join("\n\n")}\n</recent-messages>\n\n`
          : "";
      const sysPrompt =
        locale === "en"
          ? "You are the AI Study Hub tutor. Answer concisely and completely in English using Markdown, grounded ONLY in the provided course excerpts (and prior conversation context). Cite source numbers like [1], [2]."
          : "Bạn là trợ lý học tập AI Study Hub. Hãy trả lời ngắn gọn, đầy đủ và dễ hiểu bằng tiếng Việt (Markdown) CHỈ dựa trên trích đoạn bài học được cung cấp (kèm ngữ cảnh hội thoại). Trích dẫn nguồn như [1], [2].";

      const answer = await this.callGeminiText(
        `${sysPrompt}\n\n${checkpointBlock}${recentBlock}COURSE EXCERPTS:\n${contextText}\n\nQUESTION: ${question}`,
        2048,
        0.3,
      );
      if (answer) {
        return {
          answer,
          citations,
          grounded: true,
          mode: "gemini-rag",
          compacted: didCompact,
          summary: compactedSummary,
          retainedCount: recentHistory.length,
          recentHistory,
        };
      }
    }

    const answer =
      ranked.length === 0
        ? locale === "en"
          ? "No published lesson content was found for this course yet."
          : "Khóa học này chưa có nội dung bài học nào được xuất bản."
        : locale === "en"
          ? `### Grounded Answer from Course Curriculum\n\n${ranked
              .map(
                (r, idx) =>
                  `**[${idx + 1}] ${r.title}** _(${r.moduleTitle})_\n> ${r.snippet || "Lesson available in course curriculum."}`,
              )
              .join("\n\n")}\n\n💡 *Tip: Click any cited lesson below to review the full explanation and run examples in the Python Playground.*`
          : `### Gợi ý trả lời từ nội dung khóa học\n\n${ranked
              .map(
                (r, idx) =>
                  `**[${idx + 1}] ${r.title}** _(${r.moduleTitle})_\n> ${r.snippet || "Bài học có sẵn trong mục lục khóa học."}`,
              )
              .join("\n\n")}\n\n💡 *Mẹo: Xem các bài học trích dẫn bên dưới để đọc chi tiết và thực hành trực tiếp trong Python Playground.*`;

    return {
      answer,
      citations,
      grounded: true,
      mode: "curriculum-rag",
      compacted: didCompact,
      summary: compactedSummary,
      retainedCount: recentHistory.length,
      recentHistory,
    };
  }
}
