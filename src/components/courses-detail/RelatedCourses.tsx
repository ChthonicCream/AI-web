import React from "react";
import { Loader2 } from "lucide-react";
import CourseCard from "@/components/courses/course-card";
import { Category } from "@/hooks/queries/enrollments/enrollment";
import { useT } from "@/lib/i18n/dictionary";

interface RelatedCourse {
  id: string;
  product: {
    slug: string;
    title: string;
    thumbnail: string;
    totalLessons: number;
    enrollmentCnt: number;
    regularPrice: number;
    discountedPrice?: number;
    label?: string;
    language?: string;
    isFree?: boolean;
    category: Category;
    owner: {
      fullName: string;
    };
  };
}

interface RelatedCoursesProps {
  relatedCoursesData?: {
    data?: RelatedCourse[];
  };
  isLoadingRelated: boolean;
  errorRelated?: Error | null;
}

export const RelatedCourses: React.FC<RelatedCoursesProps> = ({
  relatedCoursesData,
  isLoadingRelated,
  errorRelated,
}) => {
  const { t } = useT();

  if (relatedCoursesData?.data?.length === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-white/15 via-[#FFE8D2]/15 to-[#CDDFFF]/15 w-full px-4 md:px-20 md:py-20 py-14">
      <div className="flex flex-col gap-4">
        <div className="text-3xl font-bold text-[#212B36]">
          {t.courseDetailExtra.relatedCourses}
        </div>

        {isLoadingRelated ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="animate-spin text-gray-400" size={32} />
            <span className="ml-2 text-gray-500">
              {t.courseDetailExtra.loadingRelated}
            </span>
          </div>
        ) : errorRelated ? (
          <div className="text-center py-20">
            <p className="text-red-500 mb-2">
              {t.courseDetailExtra.errorRelated}
            </p>
            <p className="text-gray-500 text-sm">
              {t.catalogExtra.retryHint}
            </p>
          </div>
        ) : relatedCoursesData?.data && relatedCoursesData?.data.length > 0 ? (
          <div className="md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8 flex flex-col mt-4">
            {relatedCoursesData?.data.map((relatedCourse) => {
              const course = relatedCourse.product;
              const regular = Number(course?.regularPrice ?? 0);
              const discounted =
                course?.discountedPrice !== undefined &&
                course?.discountedPrice !== null
                  ? Number(course.discountedPrice)
                  : undefined;
              const hasDiscount =
                discounted !== undefined && discounted < regular;

              return (
                <div
                  key={relatedCourse.id}
                  className="transition-transform hover:scale-[1.02]"
                >
                  <CourseCard
                    isFree={course?.isFree}
                    language={course?.language}
                    slug={course.slug}
                    gridNUmber={4}
                    title={course?.title}
                    imageUrl={course?.thumbnail}
                    category={course.category?.title || ""}
                    courseName={course?.title}
                    instructor={course?.owner?.fullName || ""}
                    lessonCount={course?.totalLessons ?? 0}
                    studentCount={course?.enrollmentCnt ?? 0}
                    currentPrice={
                      hasDiscount
                        ? discounted!.toLocaleString()
                        : regular.toLocaleString()
                    }
                    originalPrice={
                      hasDiscount ? regular.toLocaleString() : ""
                    }
                    badge={course?.label}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-500">{t.courseDetailExtra.noRelated}</p>
          </div>
        )}
      </div>
    </div>
  );
};
