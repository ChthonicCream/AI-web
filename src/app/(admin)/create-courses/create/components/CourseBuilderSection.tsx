"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Add, Edit, HambergerMenu, Trash } from "iconsax-react";
import { ArrowDown, ArrowUp, ChevronDown, Import, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import api from "@/api/api";
import toast from "react-hot-toast";
import AddChapterModal from "./modal/AddChapterModal";
import { CreateLessonModal } from "@/app/(admin)/create-courses/create/components/modal/CreateLessonModal";
import { CreateQuizModal } from "@/app/(admin)/create-courses/create/components/modal/CreateQuizModal";
import { UploadCodeAssignment } from "./modal/CreateAssignment/UploadCodeAssignment";
import { useCreateCourseContext } from "@/context/CreateCourseProvider";
import { IModule, useModules } from "@/hooks/queries/course/useModuleCourse";
import {
  useArchiveModule,
  useDraftLesson,
  usePublishLesson,
  usePublishModule,
} from "@/hooks/queries/course/useLessonCourse";

export default function CourseBuilderSection() {
  const [isExpandedChapters, setIsExpandedChapters] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOpenModalCreateLesson, setIsOpenModalCreateLesson] = useState(false);
  const [isOpenModalCreateQuiz, setIsOpenModalCreateQuiz] = useState(false);
  const [isOpenModalCreateAssignmentCode, setIsOpenModalCreateAssignmentCode] =
    useState(false);
  const [chapters, setChapters] = useState<IModule[]>([]);
  const [draggingModuleId, setDraggingModuleId] = useState<string | null>(null);
  const [dragOverModuleId, setDragOverModuleId] = useState<string | null>(null);
  const [draggingLesson, setDraggingLesson] = useState<{
    moduleId: string;
    lessonId: string;
  } | null>(null);
  const [dragOverLessonId, setDragOverLessonId] = useState<string | null>(null);
  const { courseData, setModuleSelected, setLessonSelected } =
    useCreateCourseContext();

  const publishLessonMutation = usePublishLesson(() => {
    refetchChapters();
  });

  const draftLessonMutation = useDraftLesson(() => {
    refetchChapters();
  });

  const publishModuleMutation = usePublishModule(() => {
    refetchChapters();
  });

  const archiveModuleMutation = useArchiveModule(() => {
    refetchChapters();
  });

  const { data: initialChapters, refetch: refetchChapters } = useModules(
    courseData?.id as string,
  );

  useEffect(() => {
    if (initialChapters) {
      setChapters((prevState) => {
        return [...initialChapters.data]
          .sort((a: any, b: any) => (a?.order ?? 0) - (b?.order ?? 0))
          .map((c: any) => {
            const findNodeModuleConfig = prevState.find(
              (item) => item.id === c.id,
            );
            return {
              ...c,
              id: c.id,
              title: c.title,
              shortDescription: c.shortDescription,
              isExpanded: findNodeModuleConfig?.isExpanded ?? false,
              lessons: [...(c.lessons || [])].sort(
                (a: any, b: any) => (a?.order ?? 0) - (b?.order ?? 0),
              ),
            };
          });
      });
    }
  }, [initialChapters]);

  const persistModuleOrder = async (ordered: IModule[]) => {
    if (!courseData?.id) return;
    try {
      await api.patch(`/cms/courses/${courseData.id}/modules/reorder`, {
        moduleIds: ordered.map((m) => m.id),
      });
      toast.success("Đã cập nhật thứ tự chương!");
    } catch {
      toast.error("Không thể lưu thứ tự chương.");
      refetchChapters();
    }
  };

  const persistLessonOrder = async (moduleId: string, orderedLessons: any[]) => {
    if (!courseData?.id) return;
    try {
      await api.patch(
        `/cms/courses/${courseData.id}/modules/${moduleId}/lessons/reorder`,
        { lessonIds: orderedLessons.map((l) => l.id) },
      );
      toast.success("Đã cập nhật thứ tự bài học!");
    } catch {
      toast.error("Không thể lưu thứ tự bài học.");
      refetchChapters();
    }
  };

  const moveModule = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    const fromIdx = chapters.findIndex((c) => c.id === fromId);
    const toIdx = chapters.findIndex((c) => c.id === toId);
    if (fromIdx < 0 || toIdx < 0) return;
    const next = [...chapters];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setChapters(next);
    persistModuleOrder(next);
  };

  const moveModuleByDelta = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= chapters.length) return;
    moveModule(chapters[index].id, chapters[target].id);
  };

  const moveLesson = (moduleId: string, fromLessonId: string, toLessonId: string) => {
    if (fromLessonId === toLessonId) return;
    const mod = chapters.find((c) => c.id === moduleId);
    if (!mod?.lessons) return;
    const fromIdx = mod.lessons.findIndex((l) => l.id === fromLessonId);
    const toIdx = mod.lessons.findIndex((l) => l.id === toLessonId);
    if (fromIdx < 0 || toIdx < 0) return;
    const nextLessons = [...mod.lessons];
    const [moved] = nextLessons.splice(fromIdx, 1);
    nextLessons.splice(toIdx, 0, moved);
    setChapters((prev) =>
      prev.map((c) => (c.id === moduleId ? { ...c, lessons: nextLessons } : c)),
    );
    persistLessonOrder(moduleId, nextLessons);
  };

  const moveLessonByDelta = (moduleId: string, index: number, delta: number) => {
    const mod = chapters.find((c) => c.id === moduleId);
    if (!mod?.lessons) return;
    const target = index + delta;
    if (target < 0 || target >= mod.lessons.length) return;
    moveLesson(moduleId, mod.lessons[index].id, mod.lessons[target].id);
  };

  const toggleChapter = (chapterId: string) => {
    setChapters(
      chapters.map((chapter) =>
        chapter.id === chapterId
          ? { ...chapter, isExpanded: !chapter.isExpanded }
          : chapter,
      ),
    );
  };

  const handlePublishModule = (chapter: IModule) => {
    if (!courseData?.id || !chapter?.id) return;

    if (chapter.status === "PUBLISHED") {
      archiveModuleMutation.mutate({
        courseId: courseData.id,
        moduleId: chapter.id,
      });
      return;
    }

    publishModuleMutation.mutate({
      courseId: courseData.id,
      moduleId: chapter.id,
    });
  };

  const handlePublishLesson = (chapter: IModule, lesson: any) => {
    if (!courseData?.id || !chapter?.id || !lesson?.id) return;

    if (lesson.status === "PUBLISHED") {
      draftLessonMutation.mutate({
        courseId: courseData.id,
        moduleId: chapter.id,
        lessonId: lesson.id,
      });
      return;
    }

    publishLessonMutation.mutate({
      courseId: courseData.id,
      moduleId: chapter.id,
      lessonId: lesson.id,
    });
  };

  // const deleteChapter = (chapterId: string) => {
  //   setChapters(chapters.filter((chapter) => chapter.id !== chapterId));
  // };

  const handleEditModule = (module: IModule) => {
    setModuleSelected(module);
    setIsModalOpen(true);
  };

  const handleEditLesson = (module: IModule, lesson: any) => {
    setLessonSelected(lesson);
    setModuleSelected(module);
    switch (lesson.type) {
      case "VIDEO":
      case "ARTICLE":
        setIsOpenModalCreateLesson(true);
        break;
      case "QUIZ":
        setIsOpenModalCreateQuiz(true);
        break;
      case "PRACTICE":
        setIsOpenModalCreateAssignmentCode(true);
        break;
    }
  };

  const handleRefetch = () => {
    refetchChapters();
  };

  // const handleSubmitCreateQuiz = (data: any) => {
  //   console.log("Submitted quiz data:", data);
  // }

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <div
        className="flex items-center justify-between p-4 cursor-pointer transition-colors"
        onClick={() => setIsExpandedChapters(!isExpandedChapters)}
      >
        <h3 className="text-base font-medium text-primary-contrastText">
          Xây dựng khóa học
        </h3>
        <ChevronDown
          className={`w-5 h-5 text-gray-600 transition-transform duration-200 ${
            isExpandedChapters ? "rotate-180" : ""
          }`}
        />
      </div>

      {isExpandedChapters && (
        <div className="p-4 space-y-3">
          {chapters.map((chapter, chapterIdx) => (
            <div
              key={chapter.id}
              draggable
              onDragStart={(e) => {
                if (draggingLesson) return;
                setDraggingModuleId(chapter.id);
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", `module:${chapter.id}`);
              }}
              onDragOver={(e) => {
                if (!draggingModuleId || draggingModuleId === chapter.id) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                setDragOverModuleId(chapter.id);
              }}
              onDragLeave={() => {
                if (dragOverModuleId === chapter.id) setDragOverModuleId(null);
              }}
              onDrop={(e) => {
                if (!draggingModuleId) return;
                e.preventDefault();
                moveModule(draggingModuleId, chapter.id);
                setDraggingModuleId(null);
                setDragOverModuleId(null);
              }}
              onDragEnd={() => {
                setDraggingModuleId(null);
                setDragOverModuleId(null);
              }}
              className={`bg-white rounded-lg border transition-all ${
                dragOverModuleId === chapter.id
                  ? "border-primary-main ring-2 ring-primary-main/30"
                  : "border-transparent"
              } ${draggingModuleId === chapter.id ? "opacity-60" : ""}`}
            >
              <div
                className="flex items-center justify-between p-3 cursor-pointer bg-gray-50 rounded-t-lg"
                onClick={() => toggleChapter(chapter.id)}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <HambergerMenu
                    size={20}
                    color="#637381"
                    className="h-5 w-5 text-gray-400 cursor-grab active:cursor-grabbing shrink-0"
                  />
                  <h4 className="text-xl font-medium text-primary-contrastText truncate">
                    {chapter.title}
                  </h4>
                </div>
                <div className="flex items-center space-x-1 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    title="Lên"
                    disabled={chapterIdx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveModuleByDelta(chapterIdx, -1);
                    }}
                    className="h-7 w-7"
                  >
                    <ArrowUp size={14} />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    title="Xuống"
                    disabled={chapterIdx === chapters.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveModuleByDelta(chapterIdx, 1);
                    }}
                    className="h-7 w-7"
                  >
                    <ArrowDown size={14} />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditModule(chapter);
                    }}
                    className="h-8 w-8"
                  >
                    <Edit size={16} color="#637381" />
                  </Button>
                  {/*<Button*/}
                  {/*  type="button"*/}
                  {/*  variant="ghost"*/}
                  {/*  title={*/}
                  {/*    chapter?.status === "PUBLISHED" ? "Archive" : "Pulished"*/}
                  {/*  }*/}
                  {/*  onClick={(e) => {*/}
                  {/*    e.stopPropagation();*/}
                  {/*    handlePublishModule(chapter);*/}
                  {/*  }}*/}
                  {/*  size="icon"*/}
                  {/*  className="h-8 w-8"*/}
                  {/*>*/}
                  {/*  {chapter?.status === "PUBLISHED" ? (*/}
                  {/*    <Import size={16} color="#637381" className="h-4 w-4" />*/}
                  {/*  ) : (*/}
                  {/*    <Upload size={16} color="#637381" className="h-4 w-4" />*/}
                  {/*  )}{" "}*/}
                  {/*</Button>*/}
                  <ChevronDown
                    className={`w-4 h-4 text-gray-600 transition-transform duration-200 ${
                      chapter.isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </div>

              {chapter.isExpanded && (
                <div className="p-4 space-y-3">
                  {chapter?.lessons &&
                    chapter?.lessons?.map((lesson, lessonIdx) => (
                      <div
                        key={lesson.id}
                        draggable
                        onDragStart={(e) => {
                          e.stopPropagation();
                          setDraggingLesson({
                            moduleId: chapter.id,
                            lessonId: lesson.id,
                          });
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", `lesson:${lesson.id}`);
                        }}
                        onDragOver={(e) => {
                          if (
                            !draggingLesson ||
                            draggingLesson.moduleId !== chapter.id ||
                            draggingLesson.lessonId === lesson.id
                          ) {
                            return;
                          }
                          e.preventDefault();
                          e.stopPropagation();
                          e.dataTransfer.dropEffect = "move";
                          setDragOverLessonId(lesson.id);
                        }}
                        onDragLeave={() => {
                          if (dragOverLessonId === lesson.id) {
                            setDragOverLessonId(null);
                          }
                        }}
                        onDrop={(e) => {
                          if (
                            !draggingLesson ||
                            draggingLesson.moduleId !== chapter.id
                          ) {
                            return;
                          }
                          e.preventDefault();
                          e.stopPropagation();
                          moveLesson(
                            chapter.id,
                            draggingLesson.lessonId,
                            lesson.id,
                          );
                          setDraggingLesson(null);
                          setDragOverLessonId(null);
                        }}
                        onDragEnd={() => {
                          setDraggingLesson(null);
                          setDragOverLessonId(null);
                        }}
                        className={`flex items-center justify-between p-3 border rounded-md bg-white hover:bg-gray-50 transition-all ${
                          dragOverLessonId === lesson.id
                            ? "border-primary-main ring-2 ring-primary-main/30"
                            : "border-[#919EAB52]"
                        } ${
                          draggingLesson?.lessonId === lesson.id
                            ? "opacity-60"
                            : ""
                        }`}
                      >
                        <div className="flex items-center min-w-0">
                          <HambergerMenu
                            size={24}
                            color="#637381"
                            className="h-5 w-5 text-gray-400 mr-3 cursor-grab active:cursor-grabbing shrink-0"
                          />
                          <p className="text-sm font-medium truncate">{lesson.title}</p>
                        </div>
                        <div className="flex items-center space-x-1 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title="Lên"
                            disabled={lessonIdx === 0}
                            onClick={() => moveLessonByDelta(chapter.id, lessonIdx, -1)}
                            className="h-7 w-7"
                          >
                            <ArrowUp size={13} />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title="Xuống"
                            disabled={lessonIdx === (chapter.lessons?.length ?? 0) - 1}
                            onClick={() => moveLessonByDelta(chapter.id, lessonIdx, 1)}
                            className="h-7 w-7"
                          >
                            <ArrowDown size={13} />
                          </Button>
                          <Button
                            type="button"
                            onClick={() => {
                              handleEditLesson(chapter, lesson);
                            }}
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <Edit
                              size={16}
                              color="#637381"
                              className="h-4 w-4"
                            />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title={
                              lesson?.status === "PUBLISHED"
                                ? "Draft"
                                : "Pulished"
                            }
                            className="h-8 w-8"
                            onClick={() => {
                              handlePublishLesson(chapter, lesson);
                            }}
                          >
                            {lesson?.status === "PUBLISHED" ? (
                              <Import
                                size={16}
                                color="#2F57EF"
                                className="h-4 w-4"
                              />
                            ) : (
                              <Upload
                                size={16}
                                color="#637381"
                                className="h-4 w-4"
                              />
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-700"
                          >
                            <Trash
                              size={16}
                              color="#637381"
                              className="h-4 w-4"
                            />
                          </Button>
                        </div>
                      </div>
                    ))}

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={() => {
                          setIsOpenModalCreateLesson(true);
                          setModuleSelected(chapter);
                          setLessonSelected(null);
                        }}
                        className="border-primary-main/48"
                        type="button"
                        variant="outline"
                        size="sm"
                      >
                        <Add
                          size={20}
                          color="#2F57EF"
                          className="w-4 h-4 mr-1"
                        />
                        Bài học
                      </Button>
                      <Button
                        onClick={() => {
                          setIsOpenModalCreateQuiz(true);
                          setModuleSelected(chapter);
                          setLessonSelected(null);
                        }}
                        className="border-primary-main/48"
                        type="button"
                        variant="outline"
                        size="sm"
                      >
                        <Add
                          size={20}
                          color="#2F57EF"
                          className="w-4 h-4 mr-1"
                        />
                        Bài kiểm tra
                      </Button>
                      {/*<Button*/}
                      {/*  onClick={() => {*/}
                      {/*    setIsOpenModalCreateAssignmentCode(true);*/}
                      {/*    setModuleSelected(chapter);*/}
                      {/*    setLessonSelected(null);*/}
                      {/*  }}*/}
                      {/*  className="border-primary-main/48"*/}
                      {/*  type="button"*/}
                      {/*  variant="outline"*/}
                      {/*  size="sm"*/}
                      {/*>*/}
                      {/*  <Add*/}
                      {/*    size={20}*/}
                      {/*    color="#2F57EF"*/}
                      {/*    className="w-4 h-4 mr-1"*/}
                      {/*  />*/}
                      {/*  Bài tập*/}
                      {/*</Button>*/}
                    </div>
                    {/*<Button*/}
                    {/*  className="border-primary-main/48"*/}
                    {/*  size="sm"*/}
                    {/*  type="button"*/}
                    {/*  variant="outline"*/}
                    {/*>*/}
                    {/*  <ImportCurve*/}
                    {/*    size={20}*/}
                    {/*    color="#2F57EF"*/}
                    {/*    className="w-4 h-4 mr-2"*/}
                    {/*  />*/}
                    {/*  Nhập bài kiểm tra*/}
                    {/*</Button>*/}
                  </div>
                </div>
              )}
            </div>
          ))}

          <div className="pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setIsModalOpen(true);
                setModuleSelected(undefined);
              }}
              className="w-full h-11 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg"
            >
              <Add size={30} color="#212B36" className="w-4 h-4 mr-0.5" />
              Thêm chủ đề mới
            </Button>
          </div>
        </div>
      )}
      <UploadCodeAssignment
        isOpen={isOpenModalCreateAssignmentCode}
        onClose={() => {
          setModuleSelected(undefined);
          setIsOpenModalCreateAssignmentCode(false);
        }}
        onSubmit={handleRefetch}
      />
      <CreateLessonModal
        isOpen={isOpenModalCreateLesson}
        onClose={() => {
          setIsOpenModalCreateLesson(false);
          setModuleSelected(undefined);
        }}
        onSubmit={handleRefetch}
      />
      <AddChapterModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddChapter={handleRefetch}
      />
      <CreateQuizModal
        isOpen={isOpenModalCreateQuiz}
        onSubmit={handleRefetch}
        onClose={() => setIsOpenModalCreateQuiz(false)}
      />
    </Card>
  );
}
