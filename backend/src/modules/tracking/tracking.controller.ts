import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Sse,
  UseGuards,
} from "@nestjs/common";
import { Observable, of } from "rxjs";
import { PrismaService } from "../../prisma/prisma.service";
import { AuthUser, CurrentUser, JwtAuthGuard } from "../../common/auth.guard";

@UseGuards(JwtAuthGuard)
@Controller()
export class TrackingController {
  constructor(private readonly prisma: PrismaService) {}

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

  @Post("api/courses/:courseId/lessons/quizzes/:lessonId/attempts")
  async createQuizAttempt(
    @CurrentUser() user: AuthUser,
    @Param("lessonId") lessonId: string,
  ) {
    return this.prisma.quizAttempt.create({
      data: { userId: user.id, lessonId },
    });
  }

  @Get("api/courses/:courseId/lessons/quizzes/:lessonId/attempts/:attemptId/answers")
  async getQuizAttemptAnswers(@Param("attemptId") attemptId: string) {
    const attempt = await this.prisma.quizAttempt.findUnique({
      where: { id: attemptId },
    });
    if (!attempt) throw new NotFoundException("Attempt not found");
    return attempt;
  }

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

  @Get("courses/:courseId/progress")
  getCourseProgress(
    @CurrentUser() user: AuthUser,
    @Param("courseId") courseId: string,
  ) {
    return this.computeCourseProgress(user.id, courseId);
  }

  @Post("courses/:courseId/lessons/:lessonId/complete")
  async completeLesson(
    @CurrentUser() user: AuthUser,
    @Param("courseId") courseId: string,
    @Param("lessonId") lessonId: string,
  ) {
    await this.prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId } },
      update: { completedAt: new Date() },
      create: { userId: user.id, courseId, lessonId },
    });
    const summary = await this.computeCourseProgress(user.id, courseId);
    await this.prisma.enrollment.updateMany({
      where: { userId: user.id, productId: courseId, deletedAt: null },
      data: { completionRate: summary.completionRate },
    });
    return { completed: true, ...summary };
  }
}
