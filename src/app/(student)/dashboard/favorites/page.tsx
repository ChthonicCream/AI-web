"use client";

import React, { useState } from "react";
import Pagination from "@/components/ui/pagination";
import { useWishList } from "@/hooks/queries/dashboard/useStudent";
import { useAuthStore } from "@/store/slices/auth.slice";
import CourseCard from "@/components/courses/course-card";
import { useT } from "@/lib/i18n/dictionary";

function FavoritesPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const coursesPerPage = 6;
  const { t } = useT();

  const user = useAuthStore((s) => s.user);
  const { data: wishListData, isLoading, error } = useWishList(user?.id || "");

  const totalItems = wishListData?.data?.length || 0;
  const totalPages = Math.ceil(totalItems / coursesPerPage);
  const startIndex = (currentPage - 1) * coursesPerPage;
  const endIndex = startIndex + coursesPerPage;
  const currentPageData =
    wishListData?.data?.slice(startIndex, endIndex) || [];

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isLoading) {
    return (
      <div className="bg-white shadow h-max p-6 rounded-2xl">
        <h2 className="text-2xl font-semibold mb-6">
          {t.dashboardExtra.favoritesTitle}
        </h2>
        <div className="text-center py-12">
          <p className="text-gray-500">{t.dashboardExtra.favoritesLoading}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white shadow h-max p-6 rounded-2xl">
        <h2 className="text-2xl font-semibold mb-6">
          {t.dashboardExtra.favoritesTitle}
        </h2>
        <div className="text-center py-12">
          <p className="text-red-500">{t.dashboardExtra.loadError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow h-max p-6 rounded-2xl">
      <h2 className="text-2xl font-semibold mb-6">
        {t.dashboardExtra.favoritesTitle}
      </h2>

      {currentPageData.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentPageData.map((course: any) => (
            <div
              key={course.id}
              className="transition-transform hover:scale-[1.02] min-w-0"
            >
              <CourseCard
                isFree={course.course?.isFree}
                language={course.course?.language}
                slug={course.course.slug}
                gridNUmber={3}
                title={course.course.title}
                imageUrl={course.course.thumbnail}
                category={course?.course?.category?.title}
                courseName={course.course.title}
                instructor={course?.course?.owner?.fullName || "AI Study Hub"}
                lessonCount={course.course?.totalLessons}
                badge={course.course.label}
                studentCount={course.course.enrollmentCnt}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500">{t.dashboardExtra.favoritesEmpty}</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}

export default FavoritesPage;
