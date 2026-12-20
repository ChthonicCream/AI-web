"use client";
import React, { useState, useEffect, useRef, useMemo, Suspense } from "react";
import CourseCard from "@/components/courses/course-card";
import { Search, Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { CourseTab } from "@/components/courses/course-tab";
import { useCourses } from "@/hooks/queries/course/useCourses";
import {
  CourseFilters,
  DifficultyLevel,
  SortOption,
} from "@/api/types/course.type";
import { useDebounce } from "@/hooks/useDebounce";
import { useT } from "@/lib/i18n/dictionary";

type FilterKey = "all" | "free" | "paid";
type SortKey =
  | "featured"
  | "newest"
  | "priceAsc"
  | "priceDesc"
  | "ratingDesc"
  | "ratingAsc";

function CoursePageInner() {
  const { t } = useT();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSearch =
    searchParams.get("search") || searchParams.get("instructor") || "";

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortOption, setSortOption] = useState<SortKey>("featured");
  const [filterOption, setFilterOption] = useState<FilterKey>("all");
  const [difficultyFilter] = useState<DifficultyLevel[]>([]);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const filterRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const param =
      searchParams.get("search") || searchParams.get("instructor") || "";
    if (param) setSearchQuery(param);
  }, [searchParams]);

  const debouncedSearchQuery = useDebounce(searchQuery, 400);
  const isSearchPending = searchQuery !== debouncedSearchQuery;

  const sortLabels: Record<SortKey, string> = {
    featured: t.catalogExtra.sortFeatured,
    newest: t.catalogExtra.sortNewest,
    priceAsc: t.catalogExtra.sortPriceAsc,
    priceDesc: t.catalogExtra.sortPriceDesc,
    ratingDesc: t.catalogExtra.sortRatingDesc,
    ratingAsc: t.catalogExtra.sortRatingAsc,
  };

  const apiFilters: CourseFilters = useMemo(() => {
    const filters: CourseFilters = { page: currentPage };

    if (debouncedSearchQuery.trim()) {
      filters.search = debouncedSearchQuery.trim();
    }

    if (difficultyFilter.length > 0) {
      filters.difficulty = difficultyFilter;
    }

    switch (sortOption) {
      case "newest":
        filters.sort_by = SortOption.NEWEST;
        break;
      case "priceAsc":
        filters.sort_by = SortOption.PRICE_ASC;
        break;
      case "priceDesc":
        filters.sort_by = SortOption.PRICE_DESC;
        break;
      case "ratingDesc":
        filters.sort_by = SortOption.RATING_DESC;
        break;
      case "ratingAsc":
        filters.sort_by = SortOption.RATING_ASC;
        break;
      default:
        filters.sort_by = SortOption.POPULAR;
    }

    if (filterOption === "free") {
      filters.price = "free";
    } else if (filterOption === "paid") {
      filters.price = "paid";
    }

    if (selectedLanguage !== "all") {
      filters.language = selectedLanguage;
    }

    return filters;
  }, [
    debouncedSearchQuery,
    sortOption,
    filterOption,
    difficultyFilter,
    selectedLanguage,
    currentPage,
  ]);

  const { data: coursesData, isLoading, error } = useCourses(apiFilters);

  const courseTabFilters: CourseFilters = useMemo(() => {
    const filters: CourseFilters = { sort_by: SortOption.POPULAR };
    if (selectedLabel) {
      filters.label = [selectedLabel];
    }
    return filters;
  }, [selectedLabel]);

  const {
    data: courseTabData,
    isLoading: isLoadingCourseTab,
    error: errorCourseTab,
  } = useCourses(courseTabFilters);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsFilterOpen(false);
      setIsSortOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    debouncedSearchQuery,
    sortOption,
    filterOption,
    difficultyFilter,
    selectedLanguage,
  ]);

  const handleCourseClick = (courseId: string) => {
    router.push(`/course/${courseId}`);
  };

  const totalPages = coursesData?.meta?.totalPages || 0;
  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
    return Array.from({ length: 5 }, (_, i) => start + i);
  }, [totalPages, currentPage]);

  return (
    <div className="overflow-x-hidden w-full">
      {/* Header */}
      <div className="bg-gradient-to-tr from-primary-main/16 to-secondary-main/16 h-[260px] md:h-[300px] w-full px-4">
        <div className="flex flex-col items-center justify-center h-full text-center">
          <div className="flex flex-col md:flex-row items-center md:gap-8">
            <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#212B36]">
              {t.catalog.title}
            </div>
            <div className="mt-2 md:mt-0 font-light text-primary-main border bg-[#D14EA81F] border-white px-4 py-1.5 rounded-full text-sm">
              🎉 {coursesData?.meta?.total || coursesData?.data?.length || 0}{" "}
              {t.catalog.coursesBadge}
            </div>
          </div>
          <p className="text-[#212B36] mt-2 text-sm sm:text-base">
            {t.catalog.homeBreadcrumb} {">"}{" "}
            <span className="text-gray-500 ml-1">
              {t.catalog.exploreBreadcrumb}
            </span>
          </p>
        </div>
      </div>

      {/* Featured Courses */}
      <div className="bg-white w-full px-4 md:px-20 md:py-20 py-12 overflow-x-hidden">
        <div className="flex flex-col gap-4 justify-center items-center w-full min-w-0">
          <div className="text-2xl sm:text-3xl font-bold text-[#212B36] text-center">
            {t.catalog.featuredTitle}
          </div>
          <div className="text-[#637381] mt-1 text-center text-sm sm:text-base">
            {t.catalog.featuredSubtitle}
          </div>
          <CourseTab
            courses={courseTabData?.data || []}
            isLoading={isLoadingCourseTab}
            error={errorCourseTab}
            onCourseClick={handleCourseClick}
            onLabelChange={setSelectedLabel}
            activeLabel={selectedLabel}
          />
        </div>
      </div>

      {/* All Courses */}
      <div className="bg-gradient-to-r from-white via-[#FFF7ED] to-[#EFF6FF] w-full px-4 md:px-20 md:py-20 py-12">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#212B36]">
                {t.catalog.title}
              </div>
              <div className="text-sm text-gray-500 mt-1">
                {coursesData?.meta?.total || 0} {t.catalog.resultsFound}
              </div>
            </div>
            <div className="inline-flex flex-wrap items-center gap-1 bg-white p-1 rounded-xl border border-gray-200 shadow-xs self-start max-w-full">
              {[
                { key: "all", label: t.catalog.langAll },
                { key: "bilingual", label: t.catalog.langBilingual },
                { key: "en", label: t.catalog.langEn },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSelectedLanguage(opt.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    selectedLanguage === opt.key
                      ? "bg-[#212B36] text-white"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 mt-2 w-full">
            {/* Search Box */}
            <div className="relative w-full sm:max-w-[320px]">
              <input
                type="text"
                placeholder={t.catalog.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10 py-2.5 w-full rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-1 focus:ring-primary-main focus:border-primary-main"
              />
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              {isSearchPending && (
                <Loader2
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 animate-spin"
                  size={16}
                />
              )}
              {searchQuery && !isSearchPending && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M12 4L4 12M4 4l8 8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              )}
            </div>

            {/* Filter and Sort */}
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none sm:w-auto" ref={filterRef}>
                <button
                  type="button"
                  onClick={() => {
                    setIsFilterOpen(!isFilterOpen);
                    setIsSortOpen(false);
                  }}
                  className="flex items-center justify-between gap-2 bg-white px-4 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 w-full cursor-pointer"
                >
                  <span className="truncate">
                    {t.catalog.filterLabel}:{" "}
                    {filterOption === "free"
                      ? t.catalog.free
                      : filterOption === "paid"
                        ? t.catalog.paid
                        : t.catalog.all}
                  </span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    className={`shrink-0 transition-transform duration-200 ${isFilterOpen ? "rotate-180" : ""}`}
                  >
                    <path d="M8 10.6667L4 6.66675H12L8 10.6667Z" fill="#637381" />
                  </svg>
                </button>
                {isFilterOpen && (
                  <div className="absolute top-full left-0 sm:left-auto sm:right-0 mt-1 bg-white shadow-lg rounded-lg py-2 w-full sm:w-44 z-20 border border-gray-100">
                    {(["all", "free", "paid"] as FilterKey[]).map((key) => (
                      <div
                        key={key}
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                        onClick={() => {
                          setFilterOption(key);
                          setIsFilterOpen(false);
                        }}
                      >
                        {key === "all"
                          ? t.catalog.all
                          : key === "free"
                            ? t.catalog.free
                            : t.catalog.paid}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative flex-1 sm:flex-none sm:w-auto" ref={sortRef}>
                <button
                  type="button"
                  onClick={() => {
                    setIsSortOpen(!isSortOpen);
                    setIsFilterOpen(false);
                  }}
                  className="flex items-center justify-between gap-2 bg-white px-4 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 w-full whitespace-nowrap cursor-pointer"
                >
                  <span className="truncate">
                    {t.catalog.sortLabel}: {sortLabels[sortOption]}
                  </span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    className={`shrink-0 transition-transform duration-200 ${isSortOpen ? "rotate-180" : ""}`}
                  >
                    <path d="M8 10.6667L4 6.66675H12L8 10.6667Z" fill="#637381" />
                  </svg>
                </button>
                {isSortOpen && (
                  <div className="absolute top-full right-0 mt-1 bg-white shadow-lg rounded-lg py-2 w-full min-w-[190px] sm:w-52 z-20 border border-gray-100">
                    {(Object.keys(sortLabels) as SortKey[]).map((key) => (
                      <div
                        key={key}
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                        onClick={() => {
                          setSortOption(key);
                          setIsSortOpen(false);
                        }}
                      >
                        {sortLabels[key]}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {isLoading && (
            <div className="flex justify-center items-center col-span-full py-20">
              <Loader2 className="animate-spin text-gray-400" size={48} />
              <span className="ml-2 text-gray-500">{t.catalog.loading}</span>
            </div>
          )}

          {error && (
            <div className="flex justify-center items-center col-span-full py-20">
              <div className="text-center">
                <p className="text-red-500 mb-2">{t.catalogExtra.errorLoad}</p>
                <p className="text-gray-500 text-sm">
                  {t.catalogExtra.retryHint}
                </p>
              </div>
            </div>
          )}

          {!isLoading && !error && (
            <div className="md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8 flex flex-col mt-4">
              {coursesData?.data?.length ? (
                coursesData.data.map((course) => (
                  <div
                    key={course.id}
                    className="transition-transform hover:scale-[1.02] min-w-0"
                  >
                    <CourseCard
                      isFree={course?.isFree}
                      language={course.language}
                      slug={course.slug}
                      gridNUmber={4}
                      title={course.title}
                      imageUrl={course.thumbnail}
                      category={course.category.title}
                      courseName={course.title}
                      instructor={course?.owner.fullName}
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
                ))
              ) : (
                <div className="col-span-full text-center py-20">
                  <p className="text-gray-500">{t.catalog.emptyTitle}</p>
                  <p className="text-gray-400 text-sm mt-2">
                    {t.catalog.emptySubtitle}
                  </p>
                </div>
              )}
            </div>
          )}

          {!isLoading && !error && totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 bg-white cursor-pointer"
                >
                  {t.catalog.prev}
                </button>
                {pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`px-4 py-2 border border-gray-200 rounded-lg cursor-pointer ${
                      page === currentPage
                        ? "bg-primary-main text-white"
                        : "bg-white hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 bg-white cursor-pointer"
                >
                  {t.catalog.next}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CoursePage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <CoursePageInner />
    </Suspense>
  );
}
