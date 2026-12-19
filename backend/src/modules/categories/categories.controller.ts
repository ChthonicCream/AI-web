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
import { JwtAuthGuard, Roles, RolesGuard } from "../../common/auth.guard";

@Controller()
export class CategoriesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("categories")
  async getCategories(@Query("limit") limit?: string) {
    const take = Math.min(Math.max(parseInt(limit || "100", 10) || 100, 1), 500);
    return this.prisma.category.findMany({
      where: { deletedAt: null },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      take,
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Post("cms/categories")
  async createCategory(
    @Body()
    body: {
      title: string;
      shortDescription?: string;
      slug: string;
      order?: number;
    },
  ) {
    return this.prisma.category.create({
      data: {
        title: body.title,
        shortDescription: body.shortDescription || "",
        slug: body.slug,
        order: body.order ?? 0,
      },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Patch("cms/categories/:id")
  async updateCategory(
    @Param("id") id: string,
    @Body()
    body: {
      title?: string;
      shortDescription?: string;
      slug?: string;
      order?: number;
      status?: string;
    },
  ) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Category not found");
    return this.prisma.category.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.shortDescription !== undefined
          ? { shortDescription: body.shortDescription }
          : {}),
        ...(body.slug !== undefined ? { slug: body.slug } : {}),
        ...(body.order !== undefined ? { order: body.order } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
      },
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("instructor", "admin")
  @Delete("cms/categories/:id")
  async deleteCategory(@Param("id") id: string) {
    await this.prisma.category.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { deleted: true };
  }
}
