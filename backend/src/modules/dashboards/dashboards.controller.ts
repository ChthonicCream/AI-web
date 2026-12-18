import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AuthUser, CurrentUser, JwtAuthGuard } from "../../common/auth.guard";

@Controller()
export class DashboardsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("learners/:userId/profile")
  async getLearnerProfile(@Param("userId") userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException("User not found");
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId, deletedAt: null },
    });
    const completed = enrollments.filter((e) => e.completionRate >= 100).length;

    return {
      data: {
        id: user.id,
        userId: user.id,
        bio: user.bio || null,
        dateOfBirth: user.dateOfBirth,
        educationLevel: user.educationLevel,
        interests: user.interests,
        gender: user.gender || "other",
        totalCoursesEnrolled: enrollments.length,
        totalCoursesInProgress: enrollments.length - completed,
        totalCoursesCompleted: completed,
        auditInfo: {
          _createdAt: user.createdAt,
          _updatedAt: user.updatedAt,
          _deletedAt: user.deletedAt,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          deletedAt: user.deletedAt,
        },
        phoneNumber: user.phoneNumber,
        skill: user.skill,
      },
    };
  }

  @Get("learners/:userId/attempts")
  async getLearnerAttempts(@Param("userId") userId: string) {
    const attempts = await this.prisma.quizAttempt.findMany({
      where: { userId },
      include: { lesson: { include: { module: { include: { course: true } } } } },
      orderBy: { attemptAt: "desc" },
    });
    return {
      data: attempts.map((a) => ({
        ...a,
        courseTitle: a.lesson?.module?.course?.title || "",
      })),
    };
  }

  @Get("learners/:userId/submission")
  async getLearnerSubmissions(@Param("userId") userId: string) {
    const subs = await this.prisma.practiceSubmission.findMany({
      where: { userId },
      include: { lesson: { include: { module: { include: { course: true } } } } },
      orderBy: { submittedAt: "desc" },
    });
    return {
      data: subs.map((s) => ({
        ...s,
        lessonName: s.lesson?.title || "",
        courseName: s.lesson?.module?.course?.title || "",
      })),
    };
  }

  @Get("instructors/:userId/profile")
  async getInstructorProfile(@Param("userId") userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException("Instructor not found");
    const courses = await this.prisma.course.findMany({
      where: { ownerId: userId, deletedAt: null },
    });
    const courseIds = courses.map((c) => c.id);
    const [studentsCount, reviewsAgg, completedOrders] = await Promise.all([
      this.prisma.enrollment.count({
        where: { productId: { in: courseIds }, deletedAt: null },
      }),
      this.prisma.review.aggregate({
        where: { productId: { in: courseIds }, deletedAt: null },
        _avg: { rating: true },
        _count: { id: true },
      }),
      this.prisma.orderItem.findMany({
        where: {
          productId: { in: courseIds },
          order: { status: "completed", deletedAt: null },
        },
      }),
    ]);

    const totalRevenue = completedOrders.reduce(
      (sum, item) => sum + item.discountedPrice * item.quantity,
      0,
    );

    return {
      data: {
        id: user.id,
        userId: user.id,
        bio: user.bio,
        cvUrl: user.cvUrl,
        expertise: user.expertise,
        ratingAverage: String((reviewsAgg._avg.rating || 0).toFixed(1)),
        totalReviews: reviewsAgg._count.id,
        totalStudents: studentsCount,
        totalCourses: courses.length,
        isVerified: user.isVerified,
        auditInfo: {
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          deletedAt: user.deletedAt,
        },
        totalMoney: totalRevenue,
        totalPrices: totalRevenue,
        phoneNumber: user.phoneNumber,
        skill: user.skill,
      },
    };
  }

  @Get("instructors/:userId/monthly-revenue")
  async getInstructorMonthlyRevenue(
    @Param("userId") userId: string,
    @Query("year") year?: string,
  ) {
    const targetYear = parseInt(year || String(new Date().getFullYear()), 10);
    const courses = await this.prisma.course.findMany({
      where: { ownerId: userId, deletedAt: null },
      select: { id: true },
    });
    const courseIds = courses.map((c) => c.id);
    const orders = await this.prisma.orderItem.findMany({
      where: {
        productId: { in: courseIds },
        order: { status: "completed", deletedAt: null },
      },
      include: { order: true },
    });

    const monthly = Array.from({ length: 12 }, (_, idx) => ({
      month: idx + 1,
      revenue: 0,
    }));

    for (const item of orders) {
      const d = new Date(item.order.createdAt);
      if (d.getFullYear() === targetYear) {
        monthly[d.getMonth()].revenue += item.discountedPrice * item.quantity;
      }
    }

    return { data: monthly };
  }

  @Get("instructors/:userId/attempts")
  async getInstructorAttempts(@Param("userId") userId: string) {
    const attempts = await this.prisma.quizAttempt.findMany({
      where: { lesson: { module: { course: { ownerId: userId } } } },
      include: { lesson: { include: { module: { include: { course: true } } } } },
      orderBy: { attemptAt: "desc" },
    });
    return {
      data: attempts.map((a) => ({
        ...a,
        courseTitle: a.lesson?.module?.course?.title || "",
      })),
    };
  }

  @Get("instructors/:userId/submission")
  async getInstructorSubmissions(@Param("userId") userId: string) {
    const subs = await this.prisma.practiceSubmission.findMany({
      where: { lesson: { module: { course: { ownerId: userId } } } },
      include: { lesson: { include: { module: { include: { course: true } } } } },
      orderBy: { submittedAt: "desc" },
    });
    return {
      data: subs.map((s) => ({
        ...s,
        lessonName: s.lesson?.title || "",
        courseName: s.lesson?.module?.course?.title || "",
      })),
    };
  }

  @Get("wishlists")
  async getWishlists(@Query("userId") userId: string) {
    const data = await this.prisma.wishlist.findMany({
      where: { ...(userId ? { userId } : {}), deletedAt: null },
      include: {
        course: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return {
      data: data.map((w) => ({
        ...w,
        product: {
          ...w.course,
          course: w.course,
        },
      })),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post("wishlists")
  addWishlist(
    @CurrentUser() user: AuthUser,
    @Body() body: { productId: string },
  ) {
    return this.prisma.wishlist.upsert({
      where: {
        userId_productId: { userId: user.id, productId: body.productId },
      },
      update: { deletedAt: null },
      create: { userId: user.id, productId: body.productId },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Delete("wishlists/:productId")
  async removeWishlist(
    @CurrentUser() user: AuthUser,
    @Param("productId") productId: string,
  ) {
    await this.prisma.wishlist.deleteMany({
      where: { userId: user.id, productId },
    });
    return { deleted: true };
  }
}
