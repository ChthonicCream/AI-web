import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AuthUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from "../../common/auth.guard";
import { CoursesService } from "./courses.service";

@Controller()
export class CoursesController {
  constructor(
    private readonly coursesService: CoursesService,
    private readonly prisma: PrismaService,
  ) {}

  private enrichLesson(lesson: any) {
    if (!lesson) return lesson;
    const questions = Array.isArray(lesson.questions) ? lesson.questions : undefined;
    const defaultPt =
      questions && questions.length > 0 ? Math.round(100 / questions.length) : 0;
    return {
      ...lesson,
      ...(lesson.type === "QUIZ" || lesson.type === "PRACTICE"
        ? { maxScore: 100 }
        : {}),
      ...(questions
        ? {
            questions: questions.map((q: any) => ({
              ...q,
              point: q.point ?? defaultPt,
              isRequiredAnswer: q.isRequiredAnswer ?? true,
            })),
          }
        : {}),
    };
  }

  // ==================== PUBLIC COURSES ====================

  @Get("courses")
  getCourses(@Query() query: Record<string, any>) {
    return this.coursesService.listCourses(query, false);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Get("cms/courses")
  getCoursesCMS(@Query() query: Record<string, any>) {
    return this.coursesService.listCourses(query, true);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Get("cms/courses/:idOrSlug")
  getCourseCMSBySlug(@Param("idOrSlug") idOrSlug: string) {
    return this.coursesService.getCourseDetail(idOrSlug);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses")
  createCourse(@CurrentUser() user: AuthUser, @Body() body: any) {
    return this.coursesService.createCourse(user.id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch("cms/courses/:id/metadata")
  updateCourse(@Param("id") id: string, @Body() body: any) {
    return this.coursesService.updateCourse(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:id/archive")
  archiveCourse(@Param("id") id: string) {
    return this.coursesService.setCourseStatus(id, "ARCHIVED");
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:id/draft")
  draftCourse(@Param("id") id: string) {
    return this.coursesService.setCourseStatus(id, "DRAFT");
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:id/publish")
  publishCourse(@Param("id") id: string) {
    return this.coursesService.setCourseStatus(id, "PUBLISHED");
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Delete("cms/courses/:id")
  deleteCourse(@Param("id") id: string) {
    return this.coursesService.deleteCourse(id);
  }

  @Get("courses/:idOrSlug")
  getCourseByIdOrSlug(@Param("idOrSlug") idOrSlug: string) {
    return this.coursesService.getCourseDetail(idOrSlug);
  }

  @Get("courses/:courseId/related")
  getRelatedCourses(@Param("courseId") courseId: string) {
    return this.coursesService.getRelatedCourses(courseId);
  }

  // ==================== MODULES ====================

  @Get("courses/:courseId/modules")
  async getModulesPublic(@Param("courseId") courseId: string) {
    const data = await this.prisma.module.findMany({
      where: { courseId },
      orderBy: { order: "asc" },
      include: { lessons: { orderBy: { order: "asc" } } },
    });
    return { data };
  }

  @Get("courses/:courseId/modules/user")
  async getModulesForUser(@Param("courseId") courseId: string) {
    const raw = await this.prisma.module.findMany({
      where: { courseId },
      orderBy: { order: "asc" },
      include: {
        lessons: {
          orderBy: { order: "asc" },
          include: { questions: { include: { options: true }, orderBy: { order: "asc" } } },
        },
      },
    });
    const data = raw.map((m) => ({
      ...m,
      lessons: (m.lessons || []).map((l) => this.enrichLesson(l)),
    }));
    return { data };
  }

  @Get("courses/:courseId/modules/:moduleId")
  async getModuleDetail(
    @Param("courseId") courseId: string,
    @Param("moduleId") moduleId: string,
  ) {
    const raw = await this.prisma.module.findMany({
      where: { id: moduleId, courseId },
      include: {
        lessons: {
          orderBy: { order: "asc" },
          include: { questions: { include: { options: true }, orderBy: { order: "asc" } } },
        },
      },
    });
    const data = raw.map((m) => ({
      ...m,
      lessons: (m.lessons || []).map((l) => this.enrichLesson(l)),
    }));
    return { data };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Get("cms/courses/:courseId/modules")
  async getModulesCMS(@Param("courseId") courseId: string) {
    const data = await this.prisma.module.findMany({
      where: { courseId },
      orderBy: { order: "asc" },
      include: {
        lessons: {
          orderBy: { order: "asc" },
          include: { questions: { include: { options: true }, orderBy: { order: "asc" } } },
        },
      },
    });
    return { data };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/modules")
  async createModule(@Param("courseId") courseId: string, @Body() body: any) {
    const count = await this.prisma.module.count({ where: { courseId } });
    return this.prisma.module.create({
      data: {
        courseId,
        title: body.title,
        shortDescription: body.shortDescription || "",
        order: body.order ?? count + 1,
      },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch("cms/courses/:courseId/modules/reorder")
  async reorderModules(
    @Param("courseId") _courseId: string,
    @Body() body: { moduleIds?: string[]; modules?: Array<{ id: string; order: number }> },
  ) {
    if (Array.isArray(body.moduleIds)) {
      await Promise.all(
        body.moduleIds.map((id, index) =>
          this.prisma.module.update({ where: { id }, data: { order: index + 1 } }),
        ),
      );
    } else if (Array.isArray(body.modules)) {
      await Promise.all(
        body.modules.map((m) =>
          this.prisma.module.update({ where: { id: m.id }, data: { order: m.order } }),
        ),
      );
    }
    return { reordered: true };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch("cms/courses/:courseId/modules/:moduleId")
  updateModule(@Param("moduleId") moduleId: string, @Body() body: any) {
    return this.prisma.module.update({
      where: { id: moduleId },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.shortDescription !== undefined
          ? { shortDescription: body.shortDescription }
          : {}),
        ...(body.order !== undefined ? { order: body.order } : {}),
      },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/modules/:moduleId/publish")
  publishModule(@Param("moduleId") moduleId: string) {
    return this.prisma.module.update({
      where: { id: moduleId },
      data: { status: "PUBLISHED" },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/modules/:moduleId/archive")
  archiveModule(@Param("moduleId") moduleId: string) {
    return this.prisma.module.update({
      where: { id: moduleId },
      data: { status: "ARCHIVED" },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Delete("cms/courses/:courseId/modules/:moduleId")
  async deleteModule(@Param("moduleId") moduleId: string) {
    await this.prisma.module.delete({ where: { id: moduleId } });
    return { deleted: true };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch("cms/courses/:courseId/modules/:moduleId/lessons/reorder")
  async reorderLessons(
    @Param("moduleId") moduleId: string,
    @Body() body: { lessonIds?: string[]; lessons?: Array<{ id: string; order: number }> },
  ) {
    if (Array.isArray(body.lessonIds)) {
      await Promise.all(
        body.lessonIds.map((id, index) =>
          this.prisma.lesson.updateMany({
            where: { id, moduleId },
            data: { order: index + 1 },
          }),
        ),
      );
    } else if (Array.isArray(body.lessons)) {
      await Promise.all(
        body.lessons.map((l) =>
          this.prisma.lesson.updateMany({
            where: { id: l.id, moduleId },
            data: { order: l.order },
          }),
        ),
      );
    }
    return { reordered: true };
  }

  // ==================== LESSONS ====================

  @Get("courses/:courseId/modules/:moduleId/lessons")
  async getLessons(@Param("moduleId") moduleId: string) {
    const raw = await this.prisma.lesson.findMany({
      where: { moduleId },
      orderBy: { order: "asc" },
      include: { questions: { include: { options: true }, orderBy: { order: "asc" } } },
    });
    return { data: raw.map((l) => this.enrichLesson(l)) };
  }

  @Get("courses/:courseId/modules/:moduleId/lessons/:lessonId")
  async getLessonById(
    @Param("moduleId") moduleId: string,
    @Param("lessonId") lessonId: string,
  ) {
    const lesson = await this.prisma.lesson.findFirst({
      where: { id: lessonId, moduleId },
      include: {
        questions: {
          orderBy: { order: "asc" },
          include: { options: { orderBy: { order: "asc" } } },
        },
      },
    });
    if (!lesson) throw new NotFoundException("Lesson not found");
    return this.enrichLesson(lesson);
  }

  private async createLesson(moduleId: string, type: string, body: any) {
    const count = await this.prisma.lesson.count({ where: { moduleId } });
    return this.prisma.lesson.create({
      data: {
        moduleId,
        type,
        title: body.title,
        shortDescription: body.shortDescription || "",
        description: body.description || "",
        order: body.order ?? count + 1,
        duration: Number(body.duration ?? 0),
        isPreviewable: Boolean(body.isPreviewable),
        thumbnail: body.thumbnail || null,
        attachment: body.attachmentUrl || body.attachment || null,
        videoUrl: body.videoUrl || null,
        htmlContent: body.htmlContent || null,
        practiceType: body.practiceType || null,
        language: body.language || null,
        passingScore: body.passingScore ?? null,
        inputFile: body.inputFile || null,
        outputFile: body.outputFile || null,
        suggestion: body.suggestion || null,
        sampleContent: body.sampleContent || null,
        answerContent: body.answerContent || null,
        sampleImageUrl: body.sampleImageUrl || null,
      },
    });
  }

  private updateLesson(lessonId: string, body: any) {
    const data: Record<string, any> = {};
    for (const key of [
      "title",
      "shortDescription",
      "description",
      "order",
      "duration",
      "isPreviewable",
      "thumbnail",
      "attachment",
      "videoUrl",
      "htmlContent",
      "practiceType",
      "language",
      "passingScore",
      "inputFile",
      "outputFile",
      "suggestion",
      "sampleContent",
      "answerContent",
      "sampleImageUrl",
    ]) {
      if (body[key] !== undefined) data[key] = body[key];
    }
    if (body.attachmentUrl !== undefined) data.attachment = body.attachmentUrl;
    return this.prisma.lesson.update({ where: { id: lessonId }, data });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/modules/:moduleId/lessons/articles")
  createLessonArticle(@Param("moduleId") moduleId: string, @Body() body: any) {
    return this.createLesson(moduleId, "ARTICLE", body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch("cms/courses/:courseId/modules/:moduleId/lessons/articles/:lessonId")
  updateLessonArticle(@Param("lessonId") lessonId: string, @Body() body: any) {
    return this.updateLesson(lessonId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/modules/:moduleId/lessons/videos")
  createLessonVideo(@Param("moduleId") moduleId: string, @Body() body: any) {
    return this.createLesson(moduleId, "VIDEO", body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch("cms/courses/:courseId/modules/:moduleId/lessons/videos/:lessonId")
  updateLessonVideo(@Param("lessonId") lessonId: string, @Body() body: any) {
    return this.updateLesson(lessonId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/modules/:moduleId/lessons/quizzes")
  createLessonQuiz(@Param("moduleId") moduleId: string, @Body() body: any) {
    return this.createLesson(moduleId, "QUIZ", body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch("cms/courses/:courseId/modules/:moduleId/lessons/quizzes/:lessonId")
  updateLessonQuiz(@Param("lessonId") lessonId: string, @Body() body: any) {
    return this.updateLesson(lessonId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/modules/:moduleId/lessons/practices")
  createLessonPractice(@Param("moduleId") moduleId: string, @Body() body: any) {
    return this.createLesson(moduleId, "PRACTICE", body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch("cms/courses/:courseId/modules/:moduleId/lessons/practices/:lessonId")
  updateLessonPractice(@Param("lessonId") lessonId: string, @Body() body: any) {
    return this.updateLesson(lessonId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/modules/:moduleId/lessons/:lessonId/publish")
  publishLesson(@Param("lessonId") lessonId: string) {
    return this.prisma.lesson.update({
      where: { id: lessonId },
      data: { status: "PUBLISHED" },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/modules/:moduleId/lessons/:lessonId/draft")
  draftLesson(@Param("lessonId") lessonId: string) {
    return this.prisma.lesson.update({
      where: { id: lessonId },
      data: { status: "DRAFT" },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/modules/:moduleId/lessons/:lessonId/archive")
  archiveLesson(@Param("lessonId") lessonId: string) {
    return this.prisma.lesson.update({
      where: { id: lessonId },
      data: { status: "ARCHIVED" },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Delete("cms/courses/:courseId/modules/:moduleId/lessons/:lessonId")
  async deleteLesson(@Param("lessonId") lessonId: string) {
    await this.prisma.lesson.delete({ where: { id: lessonId } });
    return { deleted: true };
  }

  // ==================== LESSON NOTES ====================

  @UseGuards(JwtAuthGuard)
  @Get("courses/:courseId/lessons/videos/:lessonId/notes")
  getNotes(@CurrentUser() user: AuthUser, @Param("lessonId") lessonId: string) {
    return this.prisma.lessonNote.findMany({
      where: { lessonId, userId: user.id },
      orderBy: { timestampSec: "asc" },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Post("courses/:courseId/lessons/videos/:lessonId/notes")
  createNote(
    @CurrentUser() user: AuthUser,
    @Param("lessonId") lessonId: string,
    @Body() body: { timestampSec: number; content: string },
  ) {
    return this.prisma.lessonNote.create({
      data: {
        lessonId,
        userId: user.id,
        timestampSec: body.timestampSec ?? 0,
        content: body.content,
      },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Patch("courses/:courseId/lessons/videos/:lessonId/notes/:noteId")
  updateNote(
    @Param("noteId") noteId: string,
    @Body() body: { content: string },
  ) {
    return this.prisma.lessonNote.update({
      where: { id: noteId },
      data: { content: body.content },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Delete("courses/:courseId/lessons/videos/:lessonId/notes/:noteId")
  async deleteNote(@Param("noteId") noteId: string) {
    await this.prisma.lessonNote.delete({ where: { id: noteId } });
    return { deleted: true };
  }

  // ==================== QUIZ QUESTIONS & OPTIONS ====================

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("courses/:courseId/modules/:moduleId/lessons/:lessonId/questions")
  async createQuizQuestion(
    @Param("lessonId") lessonId: string,
    @Body() body: any,
  ) {
    const count = await this.prisma.quizQuestion.count({ where: { lessonId } });
    return this.prisma.quizQuestion.create({
      data: {
        lessonId,
        title: body.title || "",
        content: body.content || body.question || "",
        explanation: body.explanation || "",
        type: body.type || "SINGLE_CHOICE",
        order: body.order ?? count + 1,
        options: Array.isArray(body.options)
          ? {
              create: body.options.map((o: any, idx: number) => ({
                content: o.content || o.text || "",
                isCorrect: Boolean(o.isCorrect),
                order: o.order ?? idx + 1,
              })),
            }
          : undefined,
      },
      include: { options: true },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch(
    "courses/:courseId/modules/:moduleId/lessons/:lessonId/questions/:questionId",
  )
  updateQuizQuestion(@Param("questionId") questionId: string, @Body() body: any) {
    return this.prisma.quizQuestion.update({
      where: { id: questionId },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.content !== undefined ? { content: body.content } : {}),
        ...(body.explanation !== undefined
          ? { explanation: body.explanation }
          : {}),
        ...(body.order !== undefined ? { order: body.order } : {}),
      },
      include: { options: true },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post(
    "courses/:courseId/modules/:moduleId/lessons/:lessonId/questions/:questionId/publish",
  )
  publishQuizQuestion(@Param("questionId") questionId: string) {
    return this.prisma.quizQuestion.update({
      where: { id: questionId },
      data: { status: "PUBLISHED" },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post(
    "courses/:courseId/modules/:moduleId/lessons/:lessonId/questions/:questionId/draft",
  )
  draftQuizQuestion(@Param("questionId") questionId: string) {
    return this.prisma.quizQuestion.update({
      where: { id: questionId },
      data: { status: "DRAFT" },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post(
    "courses/:courseId/modules/:moduleId/lessons/:lessonId/questions/:questionId/archive",
  )
  archiveQuizQuestion(@Param("questionId") questionId: string) {
    return this.prisma.quizQuestion.update({
      where: { id: questionId },
      data: { status: "ARCHIVED" },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post(
    "courses/:courseId/modules/:moduleId/lessons/:lessonId/questions/:questionId/options",
  )
  createQuizOption(@Param("questionId") questionId: string, @Body() body: any) {
    return this.prisma.quizOption.create({
      data: {
        questionId,
        content: body.content || "",
        isCorrect: Boolean(body.isCorrect),
        order: body.order ?? 0,
      },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch(
    "courses/:courseId/modules/:moduleId/lessons/:lessonId/questions/:questionId/options/:optionId",
  )
  updateQuizOption(@Param("optionId") optionId: string, @Body() body: any) {
    return this.prisma.quizOption.update({
      where: { id: optionId },
      data: {
        ...(body.content !== undefined ? { content: body.content } : {}),
        ...(body.isCorrect !== undefined
          ? { isCorrect: Boolean(body.isCorrect) }
          : {}),
        ...(body.order !== undefined ? { order: body.order } : {}),
      },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Delete(
    "courses/:courseId/modules/:moduleId/lessons/:lessonId/questions/:questionId/options/:optionId",
  )
  async deleteQuizOption(@Param("optionId") optionId: string) {
    await this.prisma.quizOption.delete({ where: { id: optionId } });
    return { deleted: true };
  }

  // ==================== FAQS ====================

  @Get("courses/:courseId/faqs")
  getFAQsPublic(@Param("courseId") courseId: string) {
    return this.prisma.faq.findMany({
      where: { productId: courseId, status: "PUBLISHED" },
      orderBy: { order: "asc" },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Get("cms/courses/:courseId/faqs")
  getFAQsCMS(@Param("courseId") courseId: string) {
    return this.prisma.faq.findMany({
      where: { productId: courseId },
      orderBy: { order: "asc" },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/faqs")
  createFAQ(@Param("courseId") courseId: string, @Body() body: any) {
    return this.prisma.faq.create({
      data: {
        productId: courseId,
        question: body.question,
        answer: body.answer,
        order: String(body.order ?? "0"),
        status: body.status || "PUBLISHED",
      },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch("cms/courses/:courseId/faqs/:faqId")
  updateFAQ(@Param("faqId") faqId: string, @Body() body: any) {
    return this.prisma.faq.update({
      where: { id: faqId },
      data: {
        ...(body.question !== undefined ? { question: body.question } : {}),
        ...(body.answer !== undefined ? { answer: body.answer } : {}),
        ...(body.order !== undefined ? { order: String(body.order) } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
      },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Delete("cms/courses/:courseId/faqs/:faqId")
  async deleteFAQ(@Param("faqId") faqId: string) {
    await this.prisma.faq.delete({ where: { id: faqId } });
    return { deleted: true };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/faqs/:faqId/publish")
  publishFAQ(@Param("faqId") faqId: string) {
    return this.prisma.faq.update({
      where: { id: faqId },
      data: { status: "PUBLISHED" },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/courses/:courseId/faqs/:faqId/draft")
  draftFAQ(@Param("faqId") faqId: string) {
    return this.prisma.faq.update({
      where: { id: faqId },
      data: { status: "DRAFT" },
    });
  }

  // ==================== REVIEWS ====================

  @Get("products/:courseId/reviews")
  async getReviews(@Param("courseId") courseId: string) {
    const data = await this.prisma.review.findMany({
      where: { productId: courseId, deletedAt: null },
      include: { user: { select: { id: true, fullName: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" },
    });
    return { data };
  }

  @Get("products/:courseId/reviews/summary")
  async getReviewSummary(@Param("courseId") courseId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { productId: courseId, deletedAt: null },
    });
    const totalCount = reviews.length;
    const averageRating =
      totalCount > 0
        ? Number(
            (reviews.reduce((s, r) => s + r.rating, 0) / totalCount).toFixed(1),
          )
        : 0;
    const distribution: Record<string, number> = {
      "1": 0,
      "2": 0,
      "3": 0,
      "4": 0,
      "5": 0,
    };
    for (const r of reviews) {
      const key = String(Math.min(Math.max(Math.round(r.rating), 1), 5));
      distribution[key] = (distribution[key] || 0) + 1;
    }
    return {
      totalCount,
      averageRating,
      distribution,
      data: reviews,
      avg: averageRating,
      count: totalCount,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post("products/:courseId/reviews")
  async createReview(
    @CurrentUser() user: AuthUser,
    @Param("courseId") courseId: string,
    @Body() body: { rating: number; title?: string; content: string },
  ) {
    const review = await this.prisma.review.create({
      data: {
        userId: user.id,
        productId: courseId,
        rating: Number(body.rating || 5),
        title: body.title || "",
        content: body.content || "",
      },
    });

    const agg = await this.prisma.review.aggregate({
      where: { productId: courseId, deletedAt: null },
      _avg: { rating: true },
      _count: { id: true },
    });
    await this.prisma.course.update({
      where: { id: courseId },
      data: {
        ratingAvg: Number((agg._avg.rating || 0).toFixed(1)),
        ratingCnt: agg._count.id,
      },
    });

    return review;
  }
}
