"use client";

import CourseCard from "@/components/courses/course-card";
import React from "react";
import { Course, CourseLabel } from "@/api/types/course.type";
import { Loader2 } from "lucide-react";
import { useT } from "@/lib/i18n/dictionary";

interface CourseTabProps {
  courses?: Course[];
  isLoading?: boolean;
  error?: any;
  onCourseClick?: (courseId: string) => void;
  onLabelChange?: (label: string | null) => void;
  activeLabel?: string | null;
  variant?: "default" | "home";
}

export function CourseTab({
  courses = [],
  isLoading = false,
  error = null,
  onLabelChange,
  activeLabel,
  variant = "default",
}: CourseTabProps) {
  const isHome = variant === "home";
  const { t } = useT();

  const listTab = [
    { id: 1, name: t.catalogExtra.tabAll, label: null },
    { id: 2, name: t.catalogExtra.tabFeatured, label: CourseLabel.FEATURED },
    { id: 3, name: t.catalogExtra.tabPopular, label: CourseLabel.BEST_SELLER },
    { id: 4, name: t.catalogExtra.tabTrending, label: CourseLabel.HOT },
    { id: 5, name: t.catalogExtra.tabNewest, label: CourseLabel.NEW },
  ];

  const getActiveTabId = () => {
    const matchingTab = listTab.find((tab) => tab.label === activeLabel);
    return matchingTab?.id || 1;
  };

  const displayCourses = courses.slice(0, isHome ? 8 : 3);

  return (
    <div className={isHome ? "flex w-full flex-col" : "flex flex-col gap-4 w-full min-w-0"}>
      <div
        className={
          isHome
            ? "flex flex-nowrap overflow-x-auto max-w-full items-center gap-2 sm:gap-3 py-6 sm:py-8 pb-2"
            : "mt-5 mb-5 flex flex-nowrap overflow-x-auto max-w-full justify-start md:justify-center gap-2 sm:gap-3 pb-2"
        }
      >
        {listTab.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onLabelChange?.(tab.label)}
            className={
              isHome
                ? `relative shrink-0 flex cursor-pointer items-center justify-center rounded-full px-5 py-2 text-sm sm:text-base font-semibold leading-6 transition-all whitespace-nowrap ${
                    getActiveTabId() === tab.id
                      ? "bg-primary-main text-white"
                      : "border border-primary-main bg-white text-primary-main hover:bg-primary-main/5"
                  }`
                : `relative shrink-0 flex min-w-[96px] sm:min-w-[120px] cursor-pointer flex-col items-center justify-center rounded-full px-5 sm:px-8 py-2.5 sm:py-3.5 transition-all whitespace-nowrap ${
                    getActiveTabId() === tab.id
                      ? "bg-primary-main text-white"
                      : "border border-gray-200 bg-white text-[#637381] hover:bg-gray-50"
                  }`
            }
          >
            {isHome ? (
              tab.name
            ) : (
              <span
                className={`text-sm font-medium ${
                  getActiveTabId() === tab.id ? "text-[#FFFFFF]" : "text-gray-700"
                }`}
              >
                {tab.name}
              </span>
            )}
          </button>
        ))}
      </div>

      <div
        className={
          isHome
            ? "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            : "flex flex-col gap-6 md:grid md:grid-cols-3"
        }
      >
        {isLoading ? (
          <div
            className={`${isHome ? "col-span-full" : "col-span-3"} flex items-center justify-center py-20`}
          >
            <Loader2 className="animate-spin text-gray-400" size={32} />
            <span className="ml-2 text-gray-500">{t.catalog.loading}</span>
          </div>
        ) : error ? (
          <div
            className={`${isHome ? "col-span-full" : "col-span-3"} flex items-center justify-center py-20`}
          >
            <div className="text-center">
              <p className="mb-2 text-red-500">{t.catalogExtra.errorLoad}</p>
              <p className="text-sm text-gray-500">
                {t.catalogExtra.retryHint}
              </p>
            </div>
          </div>
        ) : displayCourses.length > 0 ? (
          displayCourses.map((course) => (
            <div
              key={course.id}
              className="transition-transform hover:scale-[1.02] min-w-0"
            >
              <CourseCard
                isFree={course?.isFree}
                language={course?.language}
                slug={course.slug}
                badge={course.label}
                title={course.title}
                imageUrl={course.thumbnail}
                category={course.category.title}
                courseName={course.title}
                instructor={course?.owner.fullName}
                lessonCount={course.totalLesson}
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
          ))
        ) : (
          <div
            className={`${isHome ? "col-span-full" : "col-span-3"} py-20 text-center`}
          >
            <p className="text-gray-500">{t.catalogExtra.emptyTabs}</p>
          </div>
        )}
      </div>
    </div>
  );
}
