import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { mapCourseDetail, mapCourseListItem } from "../../common/mappers";

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveCourse(idOrSlug: string) {
    const course = await this.prisma.course.findFirst({
      where: {
        deletedAt: null,
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        category: true,
        owner: true,
        modules: {
          orderBy: { order: "asc" },
          include: { lessons: { orderBy: { order: "asc" } } },
        },
      },
    });
    if (!course) throw new NotFoundException("Course not found");
    return course;
  }

  async listCourses(query: Record<string, any>, isCms: boolean) {
    const page = Math.max(parseInt(query.page || "1", 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(query.limit || query.perPage || "12", 10) || 12, 1),
      100,
    );
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (!isCms) {
      where.status = "PUBLISHED";
    } else if (query.status) {
      where.status = query.status;
    } else {
      const allowed = ["PUBLISHED"];
      if (query.include_draft === "true") allowed.push("DRAFT");
      if (query.include_archived === "true") allowed.push("ARCHIVED");
      if (allowed.length < 3 && query.include_draft === undefined && query.include_archived === undefined) {
        // CMS default returns all non-deleted courses unless filtered
      } else {
        where.status = { in: allowed };
      }
    }

    if (query.owner_id) {
      where.ownerId = query.owner_id;
    }

    if (query.search) {
      where.OR = [
        { title: { contains: String(query.search), mode: "insensitive" } },
        {
          shortDescription: {
            contains: String(query.search),
            mode: "insensitive",
          },
        },
      ];
    }

    if (query.category) {
      const cats = Array.isArray(query.category)
        ? query.category
        : [query.category];
      where.category = {
        OR: [{ id: { in: cats } }, { slug: { in: cats } }],
      };
    }

    if (query.difficulty) {
      const diffs = Array.isArray(query.difficulty)
        ? query.difficulty
        : [query.difficulty];
      if (!diffs.includes("ALL")) {
        where.difficulty = { in: diffs };
      }
    }

    if (query.label) {
      const labels = Array.isArray(query.label) ? query.label : [query.label];
      where.label = { in: labels };
    }

    if (query.language && query.language !== "all") {
      where.language = String(query.language).toLowerCase();
    }

    if (query.price === "free") {
      where.OR = [...(where.OR || []), { isFree: true }, { regularPrice: 0 }];
    } else if (query.price === "paid") {
      where.regularPrice = { gt: 0 };
      where.isFree = false;
    }

    if (query.rating_min) {
      where.ratingAvg = { gte: Number(query.rating_min) || 0 };
    }

    let orderBy: any = { createdAt: "desc" };
    switch (query.sort_by) {
      case "popular":
        orderBy = { enrollmentCnt: "desc" };
        break;
      case "rating_desc":
        orderBy = { ratingAvg: "desc" };
        break;
      case "rating_asc":
        orderBy = { ratingAvg: "asc" };
        break;
      case "price_asc":
        orderBy = { regularPrice: "asc" };
        break;
      case "price_desc":
        orderBy = { regularPrice: "desc" };
        break;
    }

    const [total, rows] = await Promise.all([
      this.prisma.course.count({ where }),
      this.prisma.course.findMany({
        where,
        include: {
          category: true,
          owner: true,
          modules: { include: { lessons: { select: { id: true } } } },
        },
        orderBy,
        skip,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(Math.ceil(total / limit), 1);

    return {
      data: rows.map(mapCourseListItem),
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  async getCourseDetail(idOrSlug: string) {
    const course = await this.resolveCourse(idOrSlug);
    return mapCourseDetail(course);
  }

  async getRelatedCourses(courseId: string) {
    const current = await this.prisma.course.findUnique({
      where: { id: courseId },
    });
    const others = await this.prisma.course.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        id: { not: courseId },
        ...(current ? { categoryId: current.categoryId } : {}),
      },
      include: {
        category: true,
        owner: true,
        modules: { include: { lessons: true } },
      },
      take: 4,
    });

    return {
      data: others.map((c, idx) => {
        const mapped = mapCourseDetail(c);
        return {
          id: `${courseId}-${c.id}`,
          productId: courseId,
          relatedId: c.id,
          order: idx + 1,
          notes: "",
          relatedTo: mapped,
          product: mapped,
        };
      }),
    };
  }

  async createCourse(ownerId: string, body: any) {
    const slug =
      body.slug ||
      `${(body.title || "course")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-${Date.now().toString().slice(-4)}`;

    const created = await this.prisma.course.create({
      data: {
        title: body.title,
        slug,
        shortDescription: body.shortDescription || "",
        description: body.description || "",
        thumbnail: body.thumbnail || "/images/home/course-placeholder.png",
        previewImg: body.previewImg || body.thumbnail || "",
        previewVideo: body.previewVideo || "",
        label: body.label || "NEW",
        difficulty: body.difficulty || "ALL",
        regularPrice: Number(body.regularPrice ?? 0),
        discountedPrice:
          body.discountedPrice !== undefined && body.discountedPrice !== null
            ? Number(body.discountedPrice)
            : null,
        isFree: Boolean(body.isFree) || Number(body.regularPrice ?? 0) === 0,
        requirements: body.requirements || "",
        learningOutcomes: body.learningOutcomes || "",
        overview: Array.isArray(body.overview) ? body.overview : [],
        language: body.language || "vi",
        categoryId: body.categoryId,
        ownerId,
        status: "DRAFT",
      },
      include: { category: true, owner: true, modules: { include: { lessons: true } } },
    });
    return mapCourseDetail(created);
  }

  async updateCourse(id: string, body: any) {
    const data: Record<string, any> = {};
    for (const key of [
      "title",
      "slug",
      "shortDescription",
      "description",
      "thumbnail",
      "previewImg",
      "previewVideo",
      "label",
      "difficulty",
      "requirements",
      "learningOutcomes",
      "categoryId",
      "overview",
      "language",
      "isFree",
      "duration",
      "isAllowFaq",
      "isDripContent",
    ]) {
      if (body[key] !== undefined) data[key] = body[key];
    }
    if (body.regularPrice !== undefined)
      data.regularPrice = Number(body.regularPrice);
    if (body.discountedPrice !== undefined)
      data.discountedPrice =
        body.discountedPrice === null ? null : Number(body.discountedPrice);

    const updated = await this.prisma.course.update({
      where: { id },
      data,
      include: { category: true, owner: true, modules: { include: { lessons: true } } },
    });
    return mapCourseDetail(updated);
  }

  async setCourseStatus(id: string, status: "PUBLISHED" | "DRAFT" | "ARCHIVED") {
    const updated = await this.prisma.course.update({
      where: { id },
      data: { status },
      include: { category: true, owner: true, modules: { include: { lessons: true } } },
    });
    return mapCourseDetail(updated);
  }

  async deleteCourse(id: string) {
    await this.prisma.course.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
    return { deleted: true, id };
  }
}
