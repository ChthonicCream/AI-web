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
    return this.prisma.quizAttempt.findMany({
      where: { userId: user.id, lessonId },
      orderBy: { attemptAt: "desc" },
    });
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
    @Body() body: { answers?: Array<{ questionId: string; optionId: string }> },
  ) {
    const questions = await this.prisma.quizQuestion.findMany({
      where: { lessonId },
      include: { options: true },
    });

    const submitted = Array.isArray(body.answers) ? body.answers : [];
    let correct = 0;

    for (const q of questions) {
      const correctOptionIds = q.options
        .filter((o) => o.isCorrect)
        .map((o) => o.id);
      const ans = submitted.find((a) => a.questionId === q.id);
      if (ans && correctOptionIds.includes(ans.optionId)) {
        correct += 1;
      }
    }

    const total = questions.length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 100;
    const isPassed = score >= 50;

    return this.prisma.quizAttempt.update({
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
  }

  @Get("courses/:courseId/lessons/practice-submissions/:lessonId")
  getPracticeSubmissions(
    @CurrentUser() user: AuthUser,
    @Param("lessonId") lessonId: string,
  ) {
    return this.prisma.practiceSubmission.findMany({
      where: { userId: user.id, lessonId },
      orderBy: { submittedAt: "desc" },
    });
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
}
