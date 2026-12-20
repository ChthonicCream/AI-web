import React, { useState } from "react";
import Image from "next/image";
import { ArrowDown2, ArrowUp2, Backward5Seconds } from "iconsax-react";
import { formatToHourUnit } from "@/until";
import { useT } from "@/lib/i18n/dictionary";
import { localizeCategoryTitle, localizeCourseTitle } from "@/lib/i18n/courseTitles";

interface CourseSidebarProps {
  courseDetail: {
    id: string;
    slug?: string;
    thumbnail: string;
    category: { title: string; slug?: string };
    title: string;
    ratingAvg?: number;
    ratingCnt: number;
    enrollmentCnt: number;
    discountedPrice?: number;
    regularPrice: number;
    duration?: number;
    totalLessons?: number;
    certification?: boolean;
    totalCompletedLessons?: number;
    language?: string;
    isFree?: boolean;
  };
  onCheckoutCourse: () => void;
  handlePushToCart: () => void;
  handleLearn: () => void;
  enrolled: boolean;
}

export const CourseSidebar: React.FC<CourseSidebarProps> = ({
  courseDetail,
  onCheckoutCourse,
  handlePushToCart,
  enrolled = false,
  handleLearn,
}) => {
  const { t, locale } = useT();
  const [showMoreCardProduct, setShowMoreCardProduct] = useState(false);
  const displayTitle = localizeCourseTitle(
    courseDetail.slug,
    courseDetail.title,
    locale,
  );
  const displayCategory = localizeCategoryTitle(
    courseDetail.category?.slug || courseDetail.category?.title,
    courseDetail.category?.title,
    locale,
  );

  return (
    <div className="w-full lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-lg p-5 border border-gray-200">
        <div className="w-full aspect-video relative rounded-xl overflow-hidden mb-4 bg-slate-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={courseDetail.thumbnail || "/images/courses/ai-fundamentals-english.svg"}
            alt={displayTitle}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="text-primary-main text-sm font-semibold mb-1">
          {displayCategory}
        </div>
        <h2 className="text-lg font-bold leading-snug mb-3">{displayTitle}</h2>

        <div className="flex items-center text-sm mb-3">
          <div className="flex items-center">
            <span className="text-yellow-400">★</span>
            <span className="ml-1 text-gray-700">
              {courseDetail.ratingAvg || 0}
            </span>
            <span className="ml-1 text-gray-500">
              ({courseDetail.ratingCnt})
            </span>
          </div>
          <div className="mx-3 text-gray-300">|</div>
          <div className="text-gray-700">
            {courseDetail.enrollmentCnt} {t.courseSidebar.learners}
          </div>
        </div>
        {(courseDetail.discountedPrice === 0 &&
          courseDetail.regularPrice === 0) ||
        courseDetail.isFree ? (
            <div className="text-2xl font-bold text-primary-main mb-4">{t.courseSidebar.free}</div>
        ) : (
          <div className="flex items-center mb-4">
            <div className="text-2xl font-bold text-primary-main">
              {(
                courseDetail.discountedPrice || courseDetail.regularPrice
              ).toLocaleString()}
              đ
            </div>
            {courseDetail.discountedPrice && (
              <div className="ml-2 text-gray-500 line-through text-sm">
                {courseDetail.regularPrice.toLocaleString()}đ
              </div>
            )}
          </div>
        )}

        {enrolled ||
        (courseDetail.discountedPrice === 0 &&
          courseDetail.regularPrice === 0) ||
        courseDetail.isFree ? (
          <>
            <button
              onClick={handleLearn}
              className="bg-primary-main text-white w-full py-3 rounded-lg font-medium hover:bg-blue-700 transition cursor-pointer"
            >
              {t.courseSidebar.startLearning}
            </button>
          </>
        ) : (
          <>
            <button
              onClick={handlePushToCart}
              className="bg-primary-main text-white w-full py-3 rounded-lg font-medium hover:bg-blue-700 transition cursor-pointer"
            >
              {t.courseSidebar.addToCart}
            </button>
            <button
              onClick={onCheckoutCourse}
              className="bg-white border border-[#919EAB52] mt-2 text-primary w-full py-3 rounded-lg font-bold hover:bg-blue-700 hover:text-white transition cursor-pointer"
            >
              {t.courseSidebar.buyNow}
            </button>
            <div className="flex gap-2 justify-center text-secondary mt-2 text-sm items-center">
              <Backward5Seconds size="24" color="#637381" />
              {t.courseSidebar.moneyBack}
            </div>
          </>
        )}

        {/*<div className="mt-6">*/}
        {/*  <div className="flex items-center justify-between gap-2 border-b pb-2 border-dashed border-b-gray-200 mb-4">*/}
        {/*    <div className="text-secondary font-semibold">Thời lượng</div>*/}
        {/*    <div className="bg-[#919EAB29] px-2 rounded">*/}
        {/*      <span className="text-xs text-gray-500 font-semibold">*/}
        {/*        {courseDetail?.duration*/}
        {/*          ? formatToHourUnit(courseDetail.duration)*/}
        {/*          : "0"}*/}
        {/*      </span>*/}
        {/*    </div>*/}
        {/*  </div>*/}
        {/*  <div className="flex items-center justify-between gap-2 border-b pb-2 border-dashed border-b-gray-200 mb-4">*/}
        {/*    <div className="text-secondary font-semibold">Đã đăng ký</div>*/}
        {/*    <div className="bg-[#919EAB29] px-2 rounded">*/}
        {/*      <span className="text-xs text-gray-500 font-semibold">100</span>*/}
        {/*    </div>*/}
        {/*  </div>*/}
        {/*  <div className="flex items-center justify-between gap-2 border-b pb-2 border-dashed border-b-gray-200 mb-4">*/}
        {/*    <div className="text-secondary font-semibold">Bài giảng</div>*/}
        {/*    <div className="bg-[#919EAB29] px-2 rounded">*/}
        {/*      <span className="text-xs text-gray-500 font-semibold">*/}
        {/*        {courseDetail?.totalLessons}*/}
        {/*      </span>*/}
        {/*    </div>*/}
        {/*  </div>*/}
        {/*  <div className="flex items-center justify-between gap-2 border-b pb-2 border-dashed border-b-gray-200 mb-4">*/}
        {/*    <div className="text-secondary font-semibold">Cấp độ</div>*/}
        {/*    <div className="bg-[#919EAB29] px-2 rounded">*/}
        {/*      <span className="text-xs text-gray-500 font-semibold">*/}
        {/*        Cơ bản*/}
        {/*      </span>*/}
        {/*    </div>*/}
        {/*  </div>*/}

        {/*  {showMoreCardProduct && (*/}
        {/*    <>*/}
        {/*      <div className="flex items-center justify-between gap-2 border-b pb-2 border-dashed border-b-gray-200 mb-4">*/}
        {/*        <div className="text-secondary font-semibold">Ngôn ngữ</div>*/}
        {/*        <div className="bg-[#919EAB29] px-2 rounded">*/}
        {/*          <span className="text-xs text-gray-500 font-semibold">*/}
        {/*            {courseDetail?.language || "Tiếng Việt"}*/}
        {/*          </span>*/}
        {/*        </div>*/}
        {/*      </div>*/}
        {/*      <div className="flex items-center justify-between gap-2 border-b pb-2 border-dashed border-b-gray-200 mb-4">*/}
        {/*        <div className="text-secondary font-semibold">Bài kiểm tra</div>*/}
        {/*        <div className="bg-[#919EAB29] px-2 rounded">*/}
        {/*          <span className="text-xs text-gray-500 font-semibold">*/}
        {/*            {courseDetail?.totalLessons}*/}
        {/*          </span>*/}
        {/*        </div>*/}
        {/*      </div>*/}
        {/*      <div className="flex items-center justify-between gap-2 border-b pb-2 border-dashed border-b-gray-200 mb-4">*/}
        {/*        <div className="text-secondary font-semibold">Chứng chỉ</div>*/}
        {/*        <div className="bg-[#919EAB29] px-2 rounded">*/}
        {/*          <span className="text-xs text-gray-500 font-semibold">*/}
        {/*            {courseDetail?.certification ? "Có" : "Không"}*/}
        {/*          </span>*/}
        {/*        </div>*/}
        {/*      </div>*/}
        {/*      <div className="flex items-center justify-between gap-2 border-b pb-2 border-dashed border-b-gray-200 mb-4">*/}
        {/*        <div className="text-secondary font-semibold">Hoàn thành</div>*/}
        {/*        <div className="bg-[#919EAB29] px-2 rounded">*/}
        {/*          <span className="text-xs text-gray-500 font-semibold">*/}
        {/*            {courseDetail?.totalCompletedLessons}*/}
        {/*          </span>*/}
        {/*        </div>*/}
        {/*      </div>*/}
        {/*    </>*/}
        {/*  )}*/}

        {/*  <button*/}
        {/*    onClick={() => setShowMoreCardProduct(!showMoreCardProduct)}*/}
        {/*    className="text-primary-main flex items-center gap-2 mt-4 font-medium"*/}
        {/*  >*/}
        {/*    {!showMoreCardProduct ? "Hiển thị thêm" : "Ẩn bớt"}*/}
        {/*    {!showMoreCardProduct ? (*/}
        {/*      <ArrowDown2 size="20" color="#2F57EF" />*/}
        {/*    ) : (*/}
        {/*      <ArrowUp2 size="20" color="#2F57EF" />*/}
        {/*    )}*/}
        {/*  </button>*/}
        {/*</div>*/}
      </div>
    </div>
  );
};
