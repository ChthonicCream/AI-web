"use client";

import React, { useState, useEffect } from "react";
import VideoPlayer from "@/components/ui/video-player";
import LessonSidebar from "@/components/courses/lesson-sidebar";
import { ArrowLeft2, ArrowRight2 } from "iconsax-react";
import IconToggleSidebar from "../../../public/icons/lessson/IconToggleSidebar";
import IconToggleSidebarActive from "../../../public/icons/lessson/IconToggleSidebarActive";
import DocumentLesson from "@/components/lesson/DocumentLesson";
import QuizLesson from "@/components/lesson/QuizLesson";
import ExerciseLesson from "@/components/lesson/ExerciseLesson";
import { useQuizStore } from "@/store/slices/lesson.slice";
import ContentTab from "@/components/lesson/ContentTab";
import StudyCode, { defaultJavaExercise } from "@/components/lesson/StudyCode";
import { useSearchParams } from "next/navigation";
import {
  useCourseBySlug,
  useModuleForUser,
} from "@/hooks/queries/course/useCourses";
import { useGetLessonById } from "@/hooks/queries/course/useLessonCourse";
import Image from "next/image";
import AIHelperModal from "@/app/lesson/ModalChatbot";
import { Sparkles } from "lucide-react";
import api from "@/api/api";
import { useAuthStore } from "@/store/slices/auth.slice";
import { useT } from "@/lib/i18n/dictionary";
import { localizeCourseTitle } from "@/lib/i18n/courseTitles";
import Link from "next/link";

// Interface compatible with LessonSidebar
interface SidebarLesson {
  id: string;
  title: string;
  duration: string;
  type: string;
  active?: boolean;
}

interface SidebarSection {
  id: string;
  title: string;
  expanded: boolean;
  lessons: SidebarLesson[];
  progress?: string;
}

// Extended interface for internal use
interface ExtendedLesson extends SidebarLesson {
  moduleId: string;
  order: number;
  status: string;
  isPreviewable: boolean;
  description: string;
  attachmentUrl: string | null;
  sampleImageUrl: string;
  isCompleted: boolean;
}

export function LessonClient() {
  const isQuizStarted = useQuizStore((state) => state.isQuizStarted);
  const { t, locale } = useT();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const searchParams = useSearchParams();
  const slug = searchParams.get("course");
  const paramModuleId = searchParams.get("module");
  const paramLessonId = searchParams.get("lesson");

  const [activeModuleId, setActiveModuleId] = useState<string>(paramModuleId || "");
  const [activeLessonId, setActiveLessonId] = useState<string>(paramLessonId || "");

  useEffect(() => {
    if (paramModuleId) setActiveModuleId(paramModuleId);
    if (paramLessonId) setActiveLessonId(paramLessonId);
  }, [paramModuleId, paramLessonId]);

  const { data: courseDetail, isError: courseError } = useCourseBySlug(slug as string);
  const { data: moduleData, isError: moduleError } = useModuleForUser(courseDetail?.id || "");
  const { data: initValue } = useGetLessonById(
    courseDetail?.id as string,
    activeModuleId,
    activeLessonId,
  );

  useEffect(() => {
    if (!isAuthenticated || !courseDetail?.id) return;
    api
      .get(`/courses/${courseDetail.id}/progress`)
      .then((res) => {
        if (Array.isArray(res.data?.completedLessonIds)) {
          setCompletedIds(res.data.completedLessonIds);
        }
      })
      .catch(() => {
        // ignore optional progress fetch error
      });
  }, [isAuthenticated, courseDetail?.id]);

  const [sections, setSections] = useState<SidebarSection[]>([]);
  const [lessonsData, setLessonsData] = useState<ExtendedLesson[]>([]); // Store extended lesson data
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [isMobileView, setIsMobileView] = useState(false);
  const [currentLesson, setCurrentLesson] = useState<ExtendedLesson | null>(
    null,
  );
  const [isAIHelperOpen, setIsAIHelperOpen] = useState(false);

  // Map lesson type from BE to frontend
  const mapLessonType = (type: string) => {
    switch (type) {
      case "VIDEO":
        return "video";
      case "ARTICLE":
        return "doc";
      case "QUIZ":
        return "quiz";
      case "PRACTICE":
        return "exercise";
      default:
        return "video";
    }
  };

  // Format duration to display string
  const formatDuration = (duration: number) => {
    if (duration === 0) return "00:00";
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  // Transform BE data to frontend sections
  useEffect(() => {
    if (moduleData?.data) {
      const allLessonsData: ExtendedLesson[] = [];

      const transformedSections = moduleData.data
        .filter((module: any) => module.status === "PUBLISHED")
        .sort((a: any, b: any) => a.order - b.order)
        .map((module: any) => {
          const publishedLessons = module.lessons
            .filter((lesson: any) => lesson.status === "PUBLISHED")
            .sort((a: any, b: any) => a.order - b.order)
            .map((lesson: any) => {
              const extendedLesson: ExtendedLesson = {
                id: lesson.id,
                title: lesson.title,
                duration: formatDuration(lesson.duration),
                type: mapLessonType(lesson.type),
                moduleId: lesson.moduleId,
                order: lesson.order,
                status: lesson.status,
                isPreviewable: lesson.isPreviewable,
                description: lesson.description,
                attachmentUrl: lesson.attachmentUrl,
                sampleImageUrl: lesson?.sampleImageUrl,
                active: false,
                isCompleted: Boolean(lesson?.isCompleted || completedIds.includes(lesson.id)),
              };

              allLessonsData.push(extendedLesson);

              // Return sidebar-compatible lesson
              return {
                id: lesson.id,
                title: lesson.title,
                duration: formatDuration(lesson.duration),
                type: mapLessonType(lesson.type),
                active: false,
                isCompleted: Boolean(lesson?.isCompleted || completedIds.includes(lesson.id)),
              };
            });

          const doneCount = publishedLessons.filter((l: any) => l.isCompleted).length;
          return {
            id: module.id,
            title: module.title,
            expanded: module.id === paramModuleId,
            lessons: publishedLessons,
            progress: `${doneCount}/${publishedLessons.length}`,
          };
        });

      setLessonsData(allLessonsData);
      setSections(transformedSections);

      // Set current lesson based on URL params or first lesson of active module
      if (allLessonsData.length > 0) {
        let lessonToSelect = null;

        if (paramLessonId) {
          // Find lesson by lessonId
          lessonToSelect = allLessonsData.find(
            (lesson: ExtendedLesson) => lesson.id === paramLessonId,
          );
        }

        if (!lessonToSelect && paramModuleId) {
          // Find first lesson in the specified module
          lessonToSelect = allLessonsData.find(
            (lesson: ExtendedLesson) => lesson.moduleId === paramModuleId,
          );
        }

        if (!lessonToSelect) {
          // Fallback to first lesson
          lessonToSelect = allLessonsData[0];
        }

        if (lessonToSelect) {
          setCurrentLesson(lessonToSelect);
          setActiveModuleId(lessonToSelect.moduleId);
          setActiveLessonId(lessonToSelect.id);
          // Update sections to mark the selected lesson as active
          setSections((prevSections) =>
            prevSections.map((section) => ({
              ...section,
              lessons: section.lessons.map((lesson) => ({
                ...lesson,
                active: lesson.id === lessonToSelect!.id,
              })),
            })),
          );
        }
      }
    }
  }, [moduleData, paramModuleId, paramLessonId, completedIds]);

  const handleProgressUpdate = (summary: {
    completedLessonIds: string[];
  }) => {
    setCompletedIds(summary.completedLessonIds || []);
    setSections((prev) =>
      prev.map((sec) => {
        const updatedLessons = sec.lessons.map((l) => ({
          ...l,
          isCompleted: (summary.completedLessonIds || []).includes(l.id),
        }));
        const done = updatedLessons.filter((l) => l.isCompleted).length;
        return {
          ...sec,
          lessons: updatedLessons,
          progress: `${done}/${updatedLessons.length}`,
        };
      }),
    );
  };

  // Handle responsive sidebar visibility
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobileView(mobile);
      setIsSidebarVisible(!mobile);
    };

    // Initial check
    handleResize();

    // Listen for window resize
    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const toggleSection = (sectionId: string) => {
    setSections(
      sections.map((section) =>
        section.id === sectionId
          ? { ...section, expanded: !section.expanded }
          : section,
      ),
    );
  };


  const selectLesson = (lesson: SidebarLesson) => {
    // Find the extended lesson data
    const extendedLesson = lessonsData.find((l) => l.id === lesson.id);
    if (!extendedLesson) return;

    // Create a new sections array with the active lesson updated
    const newSections = sections.map((section) => ({
      ...section,
      lessons: section.lessons.map((l) => ({
        ...l,
        active: l.id === lesson.id,
      })),
    }));

    // Set the updated sections
    setSections(newSections);

    // Update current lesson & active IDs so useGetLessonById refetches the selected lesson
    setCurrentLesson(extendedLesson);
    setActiveModuleId(extendedLesson.moduleId);
    setActiveLessonId(extendedLesson.id);

    // Hide sidebar on mobile after selecting a lesson
    if (isMobileView) {
      setIsSidebarVisible(false);
    }

    // Update URL params to reflect current lesson
    const newSearchParams = new URLSearchParams(searchParams.toString());
    newSearchParams.set("lesson", lesson.id);
    newSearchParams.set("module", extendedLesson.moduleId);
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?${newSearchParams}`,
    );
  };

  const toggleSidebar = () => {
    setIsSidebarVisible(!isSidebarVisible);
  };

  const renderLessonBody = (type: string) => {
    switch (type) {
      case "video":
        return (
          <VideoPlayer
            src={initValue?.videoUrl || ""}
            poster={courseDetail?.thumbnail}
          />
        );
      case "doc":
        return (
          <DocumentLesson
            data={initValue}
            courseId={courseDetail?.id}
            courseTitle={localizeCourseTitle(
              courseDetail?.slug,
              courseDetail?.title,
              locale,
            )}
            completedLessonIds={completedIds}
            onProgressUpdate={handleProgressUpdate}
          />
        );
      case "quiz":
        return <QuizLesson dataLesson={initValue} dataCourse={courseDetail} />;
      case "exercise":
        return (
          <ExerciseLesson dataLesson={initValue} dataCourse={courseDetail} />
        );
      default:
        return null;
    }
  };

  if (courseError || moduleError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-4 text-center">
        <div className="text-lg font-medium text-red-600">
          {t.lessonExtra.noCourseError}
        </div>
        <Link
          href={slug ? `/course/${slug}` : "/course"}
          className="text-sm font-semibold text-primary-main hover:underline"
        >
          {t.lessonExtra.backToCourse}
        </Link>
      </div>
    );
  }

  if (moduleData?.data && sections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-4 text-center">
        <div className="text-lg text-gray-600">{t.lessonExtra.emptyCourse}</div>
        <Link
          href={slug ? `/course/${slug}` : "/course"}
          className="text-sm font-semibold text-primary-main hover:underline"
        >
          {t.lessonExtra.backToCourse}
        </Link>
      </div>
    );
  }

  if (!courseDetail || !currentLesson) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">{t.lessonExtra.loading}</div>
      </div>
    );
  }

  const displayCourseTitle = localizeCourseTitle(
    courseDetail?.slug,
    courseDetail?.title,
    locale,
  );

  return (
    <div className="flex relative">
      {/*<div*/}
      {/*  className="fixed bottom-10 right-20 z-50"*/}
      {/*  onClick={() => setIsAIHelperOpen(true)}*/}
      {/*>*/}
      {/*  <Image*/}
      {/*    src="/chatbot.svg"*/}
      {/*    alt="Logo"*/}
      {/*    className="m-2"*/}
      {/*    width={88}*/}
      {/*    height={88}*/}
      {/*  />*/}
      {/*</div>*/}

      {/* Left Sidebar - luôn hiện ở desktop, toggle ở mobile */}
      {isSidebarVisible && (
        <div
          className={`
          ${isMobileView ? "fixed z-20 top-0 left-0 h-full transition-transform duration-300 ease-in-out" : "relative z-10"}
          ${isSidebarVisible ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          ${isMobileView ? "w-max sm:w-[350px] bg-white shadow-xl" : "w-0 lg:w-[350px] bg-white"}
        `}
          style={{ minHeight: "100vh" }}
        >
          <LessonSidebar
            sections={sections}
            onToggleSection={toggleSection}
            onSelectLesson={selectLesson}
          />
        </div>
      )}
      {/* Overlay cho mobile khi sidebar mở */}
      {isMobileView && isSidebarVisible && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-10 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-white min-w-0">
        {/* Header with back button */}
        <div className="items-center justify-between md:flex p-4 bg-white text-primary">
          <div className="flex items-center gap-3">
            <button
              className="mr-3 bg-[#919EAB14] h-[36px] w-[36px] flex items-center justify-center rounded"
              onClick={toggleSidebar}
            >
              {isSidebarVisible ? (
                <IconToggleSidebar />
              ) : (
                <IconToggleSidebarActive />
              )}
            </button>
            <h1 className="text-lg font-medium truncate">
              {displayCourseTitle}
            </h1>
          </div>
          {/*<div className="flex items-center gap-6 mt-2 md:mt-0">*/}
          {/*  <div className="font-bold cursor-pointer flex items-center gap-1">*/}
          {/*    <ArrowLeft2 size="20" color="#212B36" />*/}
          {/*    Trước*/}
          {/*  </div>*/}
          {/*  <div className="font-bold cursor-pointer flex items-center gap-1">*/}
          {/*    Tiếp theo*/}
          {/*    <ArrowRight2 size="20" color="#212B36" />*/}
          {/*  </div>*/}
          {/*</div>*/}
        </div>

        {initValue?.practiceType === "coding" ? (
          <StudyCode
            exercise={defaultJavaExercise}
            course={courseDetail}
            initValue={initValue}
          />
        ) : (
          <>
            {renderLessonBody(currentLesson.type)}

            {!isQuizStarted && (
              <ContentTab
                courseTitle={courseDetail?.title}
                currentLesson={courseDetail}
                lessonId={activeLessonId}
                courseId={courseDetail?.id}
                dataLesson={initValue}
              />
            )}
          </>
        )}
      </div>
      <button
        type="button"
        onClick={() => setIsAIHelperOpen(true)}
        aria-label="Open AI Study Tutor"
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-primary-main px-4 py-3 text-sm font-bold text-white shadow-lg hover:bg-primary-dark transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        <Sparkles size={18} />
        <span>AI Tutor</span>
      </button>
      <AIHelperModal
        open={isAIHelperOpen}
        setOpen={setIsAIHelperOpen}
        courseId={courseDetail?.id}
        courseTitle={courseDetail?.title}
        lessonId={activeLessonId}
        lessonTitle={currentLesson?.title}
      />
    </div>
  );
}

export default LessonClient;
