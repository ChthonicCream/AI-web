import {
  Controller,
  Get,
  NotFoundException,
  Param,
  UseGuards,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import {
  AuthUser,
  CurrentUser,
  JwtAuthGuard,
  OptionalJwtAuthGuard,
} from "../../common/auth.guard";
import { mapEnrollment } from "../../common/mappers";

@Controller("enrollments")
export class EnrollmentsController {
  constructor(private readonly prisma: PrismaService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getEnrollments(@CurrentUser() user: AuthUser) {
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId: user.id, deletedAt: null },
      include: {
        user: true,
        course: {
          include: { category: true, owner: true, modules: { include: { lessons: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return enrollments.map(mapEnrollment);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get("check/:courseId")
  async checkEnrollment(
    @CurrentUser() user: AuthUser | undefined,
    @Param("courseId") courseId: string,
  ) {
    if (!user) return { enrolled: false };
    const found = await this.prisma.enrollment.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId: courseId,
        },
      },
    });
    return { enrolled: Boolean(found && !found.deletedAt) };
  }

  @UseGuards(JwtAuthGuard)
  @Get(":enrollmentId")
  async getEnrollmentById(@Param("enrollmentId") enrollmentId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id: enrollmentId },
      include: {
        user: true,
        course: {
          include: { category: true, owner: true, modules: { include: { lessons: true } } },
        },
      },
    });
    if (!enrollment || enrollment.deletedAt) {
      throw new NotFoundException("Enrollment not found");
    }
    return mapEnrollment(enrollment);
  }
}
