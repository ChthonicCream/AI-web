import React from "react";
import { useRouter } from "next/navigation";
import CourseCard from "@/components/courses/course-card";
import { useCourses } from "@/hooks/queries/course/useCourses";
import { CourseFilters } from "@/api/types/course.type";
import { Loader2 } from "lucide-react";
import { useT } from "@/lib/i18n/dictionary";

interface OtherCoursesProps {
  instructorName: string;
  instructorId: string;
  currentCourseId?: string;
  onCourseClick?: (courseSlug: string) => void;
}

export const OtherCourses: React.FC<OtherCoursesProps> = ({
  instructorName,
  instructorId,
  currentCourseId,
}) => {
  const router = useRouter();
  const { t } = useT();

  const filters: CourseFilters = {
    owner_id: instructorId,
    page: 1,
  };

  const { data: coursesData, isLoading, error } = useCourses(filters);

  const handleViewAll = () => {
    router.push(`/course?instructor=${encodeURIComponent(instructorName)}`);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="md:text-3xl text-sm font-bold text-[#212B36]">
            {t.courseDetailExtra.otherCoursesBy}{" "}
            <span className="text-primary-main">{instructorName}</span>
          </div>
        </div>
        <div className="flex justify-center items-center py-10">
          <Loader2 className="animate-spin text-gray-400" size={32} />
          <span className="ml-2 text-gray-500">{t.catalog.loading}</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="md:text-3xl text-sm font-bold text-[#212B36]">
            {t.courseDetailExtra.otherCoursesBy}{" "}
            <span className="text-primary-main">{instructorName}</span>
          </div>
        </div>
        <div className="text-center py-10">
          <p className="text-red-500">{t.catalogExtra.errorLoad}</p>
          <p className="text-gray-500 text-sm mt-2">{t.catalogExtra.retryHint}</p>
        </div>
      </div>
    );
  }

  const allCourses = coursesData?.data || [];
  const otherCourses = currentCourseId
    ? allCourses.filter((course) => course.id !== currentCourseId)
    : allCourses;

  if (otherCourses.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="md:text-3xl text-sm font-bold text-[#212B36]">
          {t.courseDetailExtra.otherCoursesBy}{" "}
          <span className="text-primary-main">{instructorName}</span>
        </div>
        {otherCourses.length > 2 && (
          <button
            type="button"
            onClick={handleViewAll}
            className="font-semibold cursor-pointer text-xs md:text-base border rounded-lg px-2 py-1 border-gray-200 hover:bg-gray-50 transition-colors"
          >
            {t.courseDetailExtra.viewAll}
          </button>
        )}
      </div>

      <div className="md:grid md:grid-cols-2 lg:grid-cols-2 gap-6 lg:gap-8 flex flex-col mt-4">
        {otherCourses.slice(0, 2).map((course) => (
          <div
            key={course.id}
            className="transition-transform hover:scale-[1.02]"
          >
            <CourseCard
              isFree={course?.isFree}
              language={course?.language}
              slug={course.slug}
              gridNUmber={2}
              title={course.title}
              imageUrl={course.thumbnail}
              category={course.category.title}
              courseName={course.title}
              instructor={course.owner.fullName}
              lessonCount={course.totalLesson}
              badge={course.label}
              studentCount={course.enrollmentCnt}
              currentPrice={
                course.pricing.discounted
                  ? course.pricing.discounted.toLocaleString()
                  : course.pricing.regular.toLocaleString()
              }
              originalPrice={
                course.pricing.discounted
                  ? course.pricing.regular.toLocaleString()
                  : ""
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
};
