"use client";

import CourseCard from "@/components/courses/course-card";
import React from "react";
import { Course, CourseLabel } from "@/api/types/course.type";
import { Loader2 } from "lucide-react";

interface CourseTabProps {
  courses?: Course[];
  isLoading?: boolean;
  error?: any;
  onCourseClick?: (courseId: string) => void;
  onLabelChange?: (label: string | null) => void;
  activeLabel?: string | null;
  variant?: "default" | "home";
}

const listTab = [
  {
    id: 1,
    name: "Tất cả",
    numberLesson: 0, // Will be updated dynamically
    label: null,
  },
  {
    id: 2,
    name: "Nổi bật",
    numberLesson: 0,
    label: CourseLabel.FEATURED,
  },
  {
    id: 3,
    name: "Phổ biến",
    numberLesson: 0,
    label: CourseLabel.BEST_SELLER,
  },
  {
    id: 4,
    name: "Xu hướng",
    numberLesson: 0,
    label: CourseLabel.HOT,
  },
  {
    id: 5,
    name: "Mới nhất",
    numberLesson: 0,
    label: CourseLabel.NEW,
  },
];

export function CourseTab({
  courses = [],
  isLoading = false,
  error = null,
  onCourseClick,
  onLabelChange,
  activeLabel,
  variant = "default",
}: CourseTabProps) {
  const isHome = variant === "home";

  // Get active tab ID based on activeLabel
  const getActiveTabId = () => {
    const matchingTab = listTab.find((tab) => tab.label === activeLabel);
    return matchingTab?.id || 1; // Default to "Tất cả" if no match
  };

  // Update tabs with actual course counts
  const updatedTabs = listTab.map((tab) => {
    if (tab.id === 1) {
      // "Tất cả" tab shows total courses available
      return { ...tab, numberLesson: courses.length };
    } else {
      // Other tabs show estimated counts (you can make these dynamic based on actual filters if needed)
      return {
        ...tab,
        numberLesson: Math.floor(courses.length * 0.7), // Estimated 70% for other categories
      };
    }
  });

  const handleTabClick = (tab: any) => {
    onLabelChange?.(tab.label);
  };

  const handleCourseClick = (courseId: string) => {
    if (onCourseClick) {
      onCourseClick(courseId);
    }
  };

  // Get courses to display (limit for preview)
  const displayCourses = courses.slice(0, isHome ? 8 : 3);

  return (
    <div className={isHome ? "flex w-full flex-col" : "flex flex-col gap-4"}>
      <div
        className={
          isHome
            ? "flex flex-wrap items-center gap-3 py-8"
            : "mt-5 mb-5 flex flex-wrap justify-center gap-3"
        }
      >
        {updatedTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab)}
            className={
              isHome
                ? `relative flex min-w-12 cursor-pointer items-center justify-center rounded-full px-6 py-2 text-base font-semibold leading-6 transition-all ${
                    getActiveTabId() === tab.id
                      ? "bg-primary-main text-white"
                      : "border border-primary-main bg-white text-primary-main hover:bg-primary-main/5"
                  }`
                : `relative flex min-w-[120px] cursor-pointer flex-col items-center justify-center rounded-full px-8 py-4 transition-all ${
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
            : "flex flex-col gap-10 md:grid md:grid-cols-3"
        }
      >
        {isLoading ? (
          <div
            className={`${isHome ? "col-span-full" : "col-span-3"} flex items-center justify-center py-20`}
          >
            <Loader2 className="animate-spin text-gray-400" size={32} />
            <span className="ml-2 text-gray-500">Đang tải khóa học...</span>
          </div>
        ) : error ? (
          <div
            className={`${isHome ? "col-span-full" : "col-span-3"} flex items-center justify-center py-20`}
          >
            <div className="text-center">
              <p className="mb-2 text-red-500">Có lỗi xảy ra khi tải dữ liệu</p>
              <p className="text-sm text-gray-500">
                {error?.message || "Vui lòng thử lại sau"}
              </p>
            </div>
          </div>
        ) : displayCourses.length > 0 ? (
          displayCourses.map((course) => (
            <div
              key={course.id}
              className="cursor-pointer transition-transform hover:scale-[1.02]"
              onClick={() => handleCourseClick(course.slug)}
            >
              <CourseCard
                isFree={course?.isFree}
                slug={course.slug}
                badge={course.label}
                title={course.title}
                imageUrl={course.thumbnail}
                category={course.category.title}
                courseName={course.title}
                instructor={`Giảng viên: ${course?.owner.fullName}`}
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
            <p className="text-gray-500">Chưa có khóa học nào</p>
          </div>
        )}
      </div>
    </div>
  );
}
