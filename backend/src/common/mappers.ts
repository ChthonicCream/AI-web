export function sanitizeUser(user: any) {
  if (!user) return null;
  const {
    passwordHash: _pw,
    emailVerificationCode: _vc,
    resetPasswordToken: _rt,
    ...safe
  } = user;
  return {
    ...safe,
    name: user.fullName || user.username || user.email,
  };
}

export function mapCourseListItem(course: any) {
  const totalLesson =
    Array.isArray(course.modules) && course.modules.length > 0
      ? course.modules.reduce(
          (sum: number, m: any) => sum + (m.lessons?.length || m._count?.lessons || 0),
          0,
        )
      : course.totalLesson ?? 0;

  return {
    id: course.id,
    title: course.title,
    slug: course.slug,
    shortDescription: course.shortDescription,
    thumbnail: course.thumbnail,
    difficulty: course.difficulty,
    label: course.label,
    language: course.language || "vi",
    totalLesson,
    owner: course.owner
      ? {
          id: course.owner.id,
          email: course.owner.email,
          fullName: course.owner.fullName,
        }
      : undefined,
    pricing: {
      regular: course.regularPrice,
      discounted: course.discountedPrice ?? undefined,
    },
    rating: {
      avg: course.ratingAvg,
      count: course.ratingCnt,
    },
    enrollmentCnt: course.enrollmentCnt,
    status: course.status,
    discountedPrice: course.discountedPrice ?? 0,
    regularPrice: course.regularPrice,
    isFree: course.isFree || course.regularPrice === 0,
    category: course.category
      ? {
          id: course.category.id,
          title: course.category.title,
          slug: course.category.slug,
        }
      : undefined,
  };
}

export function mapCourseDetail(course: any) {
  const totalLessons =
    Array.isArray(course.modules) && course.modules.length > 0
      ? course.modules.reduce(
          (sum: number, m: any) => sum + (m.lessons?.length || 0),
          0,
        )
      : 0;

  return {
    id: course.id,
    title: course.title,
    slug: course.slug,
    description: course.description,
    shortDescription: course.shortDescription,
    type: course.type,
    thumbnail: course.thumbnail,
    label: course.label,
    status: course.status,
    difficulty: course.difficulty,
    regularPrice: course.regularPrice,
    discountedPrice: course.discountedPrice ?? undefined,
    isFree: course.isFree,
    ratingAvg: course.ratingAvg,
    ratingCnt: course.ratingCnt,
    enrollmentCnt: course.enrollmentCnt,
    categoryId: course.categoryId,
    category: course.category
      ? {
          id: course.category.id,
          title: course.category.title,
          slug: course.category.slug,
        }
      : undefined,
    owner: course.owner
      ? {
          id: course.owner.id,
          email: course.owner.email,
          fullName: course.owner.fullName,
        }
      : undefined,
    previewImg: course.previewImg,
    learningOutcomes: course.learningOutcomes,
    previewVideo: course.previewVideo,
    requirements: course.requirements,
    createdAt: course.createdAt,
    updatedAt: course.updatedAt,
    totalLessons,
    duration: course.duration,
    language: course.language || "vi",
    overview: Array.isArray(course.overview) ? course.overview : [],
  };
}

export function mapOrderPayment(order: any) {
  return {
    ...order,
    items: (order.items || []).map((item: any) => ({
      ...item,
      product: item.course
        ? {
            ...item.course,
            course: item.course,
          }
        : undefined,
    })),
  };
}

export function mapEnrollment(enrollment: any) {
  return {
    ...enrollment,
    user: sanitizeUser(enrollment.user),
    course: enrollment.course ? mapCourseDetail(enrollment.course) : undefined,
  };
}
