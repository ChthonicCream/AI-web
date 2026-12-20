"use client";

import React, { useState, useEffect, useMemo } from "react";
import { SearchNormal1 } from "iconsax-react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCourses } from "@/hooks/queries/course/useCourses";
import { CourseFilters } from "@/api/types/course.type";
import { useRouter } from "next/navigation";
import _ from "lodash";
import { useT } from "@/lib/i18n/dictionary";
import { localizeCourseTitle } from "@/lib/i18n/courseTitles";

interface ISearchProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

function SearchPopup({ open, setOpen }: ISearchProps) {
  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const router = useRouter();
  const { t, locale } = useT();

  const debouncedSetSearch = useMemo(
    () =>
      _.debounce((value: string) => {
        setDebouncedSearch(value);
      }, 400),
    [],
  );

  useEffect(() => {
    debouncedSetSearch(searchValue);
    return () => {
      debouncedSetSearch.cancel();
    };
  }, [searchValue, debouncedSetSearch]);

  const trimmed = debouncedSearch.trim();
  const filters: CourseFilters = { search: trimmed || undefined };

  const { data: coursesData, isLoading, error } = useCourses(
    filters,
    open && trimmed.length > 0,
  );

  const handleCourseClick = (slug: string) => {
    setOpen(false);
    router.push(`/course/${slug}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Enter" && searchValue.trim()) {
      setOpen(false);
      router.push(`/course?search=${encodeURIComponent(searchValue.trim())}`);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => setOpen(false)}>
      <DialogContent showCloseButton={false} className="w-[600px] max-w-[90vw]">
        <DialogTitle className="sr-only">{t.searchPopup.placeholder}</DialogTitle>
        <div className="flex items-center gap-2">
          <SearchNormal1 size="24" color="#9F9FA9" />
          <Input
            className="border-0 shadow-none flex-1"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t.searchPopup.placeholder}
            autoFocus
          />
          <DialogClose className="text-[13px] text-text-primary right-4 px-2 py-1 rounded-lg bg-zinc-100 cursor-pointer">
            ESC
          </DialogClose>
        </div>

        <div className="max-h-[70vh] lg:max-h-[50vh] overflow-y-auto mt-4">
          {!trimmed ? (
            <div className="text-center py-8 text-gray-500">
              <SearchNormal1 size="48" color="#9F9FA9" className="mx-auto mb-2" />
              <p>{t.searchPopup.hint}</p>
            </div>
          ) : isLoading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="animate-spin text-gray-400" size={24} />
              <span className="ml-2 text-gray-500">{t.searchPopup.searching}</span>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-500 mb-2">{t.catalogExtra.errorLoad}</p>
              <p className="text-gray-500 text-sm">{t.catalogExtra.retryHint}</p>
            </div>
          ) : coursesData?.data && coursesData.data.length > 0 ? (
            <div className="space-y-2">
              {coursesData.data.map((course) => (
                <div
                  key={course.id}
                  className="cursor-pointer hover:bg-gray-50 rounded-lg p-3 transition-colors"
                  onClick={() => handleCourseClick(course.slug)}
                >
                  <h4 className="font-medium text-sm line-clamp-2">
                    {localizeCourseTitle(course.slug, course.title, locale)}
                  </h4>
                </div>
              ))}
              {coursesData.meta.total > coursesData.data.length && (
                <div className="text-center pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      router.push(`/course?search=${encodeURIComponent(trimmed)}`);
                    }}
                    className="text-blue-600 text-sm hover:underline cursor-pointer"
                  >
                    {t.searchPopup.viewAll} ({coursesData.meta.total})
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-2">{t.searchPopup.noResults}</p>
              <p className="text-gray-400 text-sm">{t.catalog.emptySubtitle}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default SearchPopup;
