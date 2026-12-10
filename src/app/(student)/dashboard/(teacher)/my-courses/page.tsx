"use client";

import React, { useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CourseCard from "@/components/courses/course-card";
import { useCoursesCMS } from "@/hooks/queries/course/useCourses";
import { CourseFilters } from "@/api/types/course.type";
import { EStatusCourse, useStatusCourse } from "@/hooks/queries/course/useStatusCourse";
import Pagination from "@/components/ui/pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const TABS = [
  { label: "Xuất bản", value: EStatusCourse.PUBLISHED },
  { label: "Lưu trữ", value: EStatusCourse.ARCHIVED },
  { label: "Nháp", value: EStatusCourse.DRAFT },
];

function MyCoursePage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [tabActive, setTabActive] = useState(EStatusCourse.PUBLISHED);
  const [courseToDelete, setCourseToDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const { deleteCourse } = useStatusCourse(() => {
    setCourseToDelete(null);
  });

  const apiFilters: CourseFilters = useMemo(() => {
    const filters: CourseFilters = {
      page: currentPage,
    };
    switch (tabActive) {
      case EStatusCourse.ARCHIVED:
        filters.status = EStatusCourse.ARCHIVED;
        break;
      case EStatusCourse.DRAFT:
        filters.status = EStatusCourse.DRAFT;
        break;
      case EStatusCourse.PUBLISHED:
        filters.status = EStatusCourse.PUBLISHED;
        break;
    }

    return filters;
  }, [currentPage, tabActive]);
  const { data: coursesData, isLoading } = useCoursesCMS(apiFilters);

  const handleConfirmDelete = () => {
    if (!courseToDelete) return;
    deleteCourse.mutate(courseToDelete.id);
  };

  return (
    <div className="p-6 bg-[#f9f6ff] min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold mb-4">Khóa học của tôi</h2>
        </div>
        <Tabs
          defaultValue={EStatusCourse.PUBLISHED}
          onValueChange={(value) => {
            setTabActive(value as EStatusCourse);
            setCurrentPage(1);
          }}
          className="w-full"
        >
          <TabsList className="mb-6">
            {TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {TABS.map((tab) => (
            <TabsContent key={tab.value} value={tab.value}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {!isLoading &&
                  coursesData?.data.map((course) => (
                    <div key={course.id} className="flex flex-col h-full">
                      <CourseCard
                        courseId={course.id}
                        isFree={course?.isFree}
                        slug={course.slug}
                        gridNUmber={4}
                        title={course.title}
                        imageUrl={course.thumbnail}
                        category={course.category.title}
                        courseName={course.title}
                        instructor={`Giảng viên: ${course?.owner.fullName}`}
                        lessonCount={course.totalLesson}
                        badge={course.label}
                        studentCount={course.enrollmentCnt}
                        currentPrice={
                          course.discountedPrice
                            ? course.discountedPrice.toLocaleString()
                            : course.regularPrice.toLocaleString()
                        }
                        originalPrice={
                          course?.discountedPrice
                            ? course.regularPrice.toLocaleString()
                            : ""
                        }
                        onDelete={(id, title) => setCourseToDelete({ id, title })}
                      />
                    </div>
                  ))}
              </div>
              {!isLoading && coursesData?.meta?.totalPages ? (
                <Pagination
                  currentPage={coursesData.meta.page || currentPage}
                  totalPages={coursesData.meta.totalPages}
                  onPageChange={(page) => setCurrentPage(page)}
                />
              ) : null}
            </TabsContent>
          ))}
        </Tabs>
      </div>

      <Dialog
        open={!!courseToDelete}
        onOpenChange={(open) => {
          if (!open && !deleteCourse.isPending) {
            setCourseToDelete(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-[460px] p-6">
          <DialogHeader>
            <DialogTitle className="text-left text-xl">
              Xác nhận xóa khóa học
            </DialogTitle>
            <DialogDescription className="text-left pt-2">
              Bạn có chắc chắn muốn xóa khóa học{" "}
              <span className="font-semibold text-[#212B36]">
                {courseToDelete?.title}
              </span>
              ? Hành động này không thể hoàn tác nếu backend xóa trực tiếp.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              disabled={deleteCourse.isPending}
              onClick={() => setCourseToDelete(null)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              disabled={deleteCourse.isPending}
              onClick={handleConfirmDelete}
              className="bg-[#F44336] hover:bg-[#d32f2f] text-white"
            >
              <span className="text-white">
                {deleteCourse.isPending ? "Đang xóa..." : "Xóa khóa học"}
              </span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default MyCoursePage;
