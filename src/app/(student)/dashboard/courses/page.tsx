"use client";

import React from "react";
import EnrolledCourseCard from "@/components/courses/enrolled-course-card";
import { useGetEnrollments } from "@/hooks/queries/enrollments/useEnrollments";
import { Loader2 } from "lucide-react";
import { useT } from "@/lib/i18n/dictionary";

function EnrolledCoursesPage() {
  const { data, isLoading, error } = useGetEnrollments();
  const { t } = useT();

  return (
    <div className="bg-white shadow h-max p-6 rounded-2xl">
      <h2 className="text-2xl font-semibold mb-6">
        {t.dashboard.enrolledCourses}
      </h2>

      {isLoading && (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="animate-spin text-gray-400" />
          <span className="ml-2 text-gray-500">
            {t.dashboardExtra.loadingCourses}
          </span>
        </div>
      )}

      {!isLoading && error && (
        <div className="text-center py-10 text-red-500">
          {t.dashboardExtra.loadError}
        </div>
      )}

      {!isLoading && !error && data && data.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((item) => (
            <EnrolledCourseCard
              key={item.course.id}
              imageUrl={item.course?.thumbnail}
              category={item.course.category?.title || t.catalog.coursesBadge}
              courseName={item.course?.title}
              instructor={item.course?.owner?.fullName}
              lessonCount={item.course?.totalLessons}
              studentCount={item.course?.enrollmentCnt}
              progress={item.completionRate}
              status={"in-progress"}
              slug={item.course?.slug}
            />
          ))}
        </div>
      )}

      {!isLoading && !error && (!data || data.length === 0) && (
        <div className="text-center py-10 text-gray-500">
          {t.dashboardExtra.emptyCourses}
        </div>
      )}
    </div>
  );
}

export default EnrolledCoursesPage;
