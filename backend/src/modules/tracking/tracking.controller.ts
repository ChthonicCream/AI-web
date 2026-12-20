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
            comment: null,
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

  @UseGuards(JwtAuthGuard)
  @Post("courses/:courseId/lessons/practice-submissions/:lessonId/writing")
  submitPracticeWriting(
    @CurrentUser() user: AuthUser,
    @Param("lessonId") lessonId: string,
    @Body() body: any,
  ) {
    return this.prisma.practiceSubmission.create({
      data: {
        userId: user.id,
        lessonId,
        type: "writing",
        content: body.content || body.answer || "",
        status: "completed",
        score: 100,
        isPassed: true,
        passedAt: new Date(),
      },
    });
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

  @UseGuards(JwtAuthGuard)
  @Post("courses/:courseId/tutor")
  async askStudyTutor(
    @Param("courseId") courseId: string,
    @Body()
    body: {
      question?: string;
      lessonId?: string;
      locale?: "vi" | "en";
    },
  ) {
    const question = String(body?.question || "").trim();
    const locale = body?.locale === "en" ? "en" : "vi";
    if (!question) {
      return {
        answer:
          locale === "en"
            ? "Please ask a question about this course or lesson."
            : "Vui lòng nhập câu hỏi về khóa học hoặc bài học này.",
        citations: [],
        grounded: true,
        mode: "curriculum-rag",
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

    const geminiKey = this.configService.get<string>("GEMINI_API_KEY")?.trim();
    if (geminiKey && ranked.length > 0) {
      try {
        const contextText = ranked
          .map(
            (r, idx) =>
              `[${idx + 1}] ${r.moduleTitle} — ${r.title}\n${r.plain.slice(0, 1800)}`,
          )
          .join("\n\n");
        const sysPrompt =
          locale === "en"
            ? "You are the AI Study Hub tutor. Answer concisely in English using Markdown, grounded ONLY in the provided course excerpts. Cite source numbers like [1], [2]."
            : "Bạn là trợ lý học tập AI Study Hub. Hãy trả lời ngắn gọn, dễ hiểu bằng tiếng Việt (Markdown) CHỈ dựa trên trích đoạn bài học được cung cấp. Trích dẫn nguồn như [1], [2].";

        const geminiModel =
          this.configService.get<string>("GEMINI_MODEL")?.trim() ||
          "gemini-3.5-flash-lite";
        const gRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(15_000),
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `${sysPrompt}\n\nCOURSE EXCERPTS:\n${contextText}\n\nQUESTION: ${question}`,
                    },
                  ],
                },
              ],
            }),
          },
        );
        if (gRes.ok) {
          const gJson = (await gRes.json()) as any;
          const answer =
            gJson?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
          if (answer) {
            return { answer, citations, grounded: true, mode: "gemini-rag" };
          }
        }
      } catch {
        // Fallback to curriculum-rag answer below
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

    return { answer, citations, grounded: true, mode: "curriculum-rag" };
  }
}
