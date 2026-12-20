import React, { useMemo, useState } from "react";
import {
  ArrowDown2,
  ArrowRight2,
  ArrowUp2,
  Book1,
  Code1,
  DocumentText,
  VideoPlay,
} from "iconsax-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/slices/auth.slice";
import toast from "react-hot-toast";
import { useT } from "@/lib/i18n/dictionary";

interface LessonItem {
  id: string;
  title?: string;
  order?: number;
  type?: string;
  duration?: number;
  isPreviewable?: boolean;
}

interface Module {
  title: string;
  id: string;
  order?: number;
  lessons?: LessonItem[];
}

interface CourseContentProps {
  moduleData?: {
    data?: Module[];
  };
  slug?: string;
  enrolled: boolean;
}

function formatDurationMinutes(
  seconds: number | undefined,
  hourShort: string,
  minShort: string,
  minutesWord: string,
): string {
  if (!seconds || seconds <= 0) return "—";
  const mins = Math.ceil(seconds / 60);
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}${hourShort} ${m}${minShort}` : `${h}${hourShort}`;
  }
  return `${mins} ${minutesWord}`;
}

function getLessonIcon(type?: string) {
  switch (type) {
    case "VIDEO":
      return <VideoPlay size={18} color="#19BFCE" />;
    case "QUIZ":
      return <Book1 size={18} color="#6D5DF6" />;
    case "PRACTICE":
      return <Code1 size={18} color="#FF9820" />;
    default:
      return <DocumentText size={18} color="#637381" />;
  }
}

export const CourseContent: React.FC<CourseContentProps> = ({
  moduleData,
  slug,
  enrolled,
}) => {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { t } = useT();

  const sortedModules = useMemo(() => {
    if (!moduleData?.data) return [];
    return [...moduleData.data].sort((a, b) => {
      if (typeof a.order === "number" && typeof b.order === "number") {
        return a.order - b.order;
      }
      return (a.title || "").localeCompare(b.title || "", undefined, {
        sensitivity: "base",
      });
    });
  }, [moduleData]);

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const isExpanded = (moduleId: string, index: number) => {
    if (moduleId in expandedIds) return expandedIds[moduleId];
    return index === 0;
  };

  const toggleModule = (moduleId: string, index: number) => {
    setExpandedIds((prev) => ({
      ...prev,
      [moduleId]: !(moduleId in prev ? prev[moduleId] : index === 0),
    }));
  };

  const toggleAll = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    sortedModules.forEach((m) => {
      next[m.id] = expand;
    });
    setExpandedIds(next);
  };

  const allExpanded =
    sortedModules.length > 0 &&
    sortedModules.every((m, idx) => isExpanded(m.id, idx));

  const totalLessons = sortedModules.reduce(
    (sum, mod) => sum + (mod.lessons?.length ?? 0),
    0,
  );

  const openLesson = (moduleId: string, lesson?: LessonItem) => {
    const lessonId = lesson?.id;
    if (!lessonId) {
      toast.error(t.courseDetailExtra.emptyModuleToast);
      return;
    }
    if (!user) {
      router.push("/login");
      return;
    }
    if (enrolled || lesson?.isPreviewable) {
      router.push(`/lesson?course=${slug}&module=${moduleId}&lesson=${lessonId}`);
    } else {
      toast.error(t.courseDetailExtra.buyToContinue);
    }
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
        <div>
          <h3 className="text-xl font-bold text-[#212B36]">{t.courseDetail.curriculum}</h3>
          {sortedModules.length > 0 && (
            <p className="text-sm text-gray-500 mt-1">
              {sortedModules.length} {t.courseDetail.chapters} · {totalLessons} {t.courseDetail.lessonsCount}
            </p>
          )}
        </div>
        {sortedModules.length > 1 && (
          <button
            type="button"
            onClick={() => toggleAll(!allExpanded)}
            className="text-sm font-semibold text-primary-main hover:underline self-start sm:self-auto cursor-pointer"
          >
            {allExpanded ? t.courseDetail.collapseAll : t.courseDetail.expandAll}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {sortedModules.length > 0 ? (
          sortedModules.map((item, modIdx) => {
            const lessons = [...(item.lessons || [])].sort(
              (a, b) => (a.order ?? 0) - (b.order ?? 0),
            );
            const moduleDurationSec = lessons.reduce(
              (acc, l) => acc + (l.duration || 0),
              0,
            );
            const open = isExpanded(item.id, modIdx);

            return (
              <div
                key={item.id}
                className="rounded-xl border border-gray-200 overflow-hidden bg-white"
              >
                <button
                  type="button"
                  onClick={() => toggleModule(item.id, modIdx)}
                  className="w-full px-4 py-3.5 bg-[#F8FAFC] hover:bg-gray-100 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {open ? (
                      <ArrowUp2 size={18} color="#212B36" />
                    ) : (
                      <ArrowDown2 size={18} color="#212B36" />
                    )}
                    <h4 className="font-semibold text-[#212B36] truncate">
                      {item.title}
                    </h4>
                  </div>
                  <span className="text-xs text-gray-500 shrink-0">
                    {lessons.length} {t.courseDetailExtra.lessonWord}
                    {moduleDurationSec > 0
                      ? ` · ${formatDurationMinutes(moduleDurationSec, t.courseDetailExtra.hourShort, t.courseDetailExtra.minShort, t.courseDetailExtra.minutesWord)}`
                      : ""}
                  </span>
                </button>

                {open && (
                  <div className="divide-y divide-gray-100">
                    {lessons.length > 0 ? (
                      lessons.map((lesson, lIdx) => (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => openLesson(item.id, lesson)}
                          className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-cyan-50/40 text-left cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {getLessonIcon(lesson.type)}
                            <span className="text-sm font-medium text-[#212B36] truncate">
                              {lIdx + 1}. {lesson.title || t.courseDetailExtra.lessonWord}
                            </span>
                            {lesson.isPreviewable && (
                              <span className="rounded-full bg-cyan-50 border border-cyan-200 px-2 py-0.5 text-[11px] font-semibold text-primary-main shrink-0">
                                {t.courseDetailExtra.previewBadge}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0 text-xs text-gray-500">
                            <span>
                              {formatDurationMinutes(
                                lesson.duration,
                                t.courseDetailExtra.hourShort,
                                t.courseDetailExtra.minShort,
                                t.courseDetailExtra.minutesWord,
                              )}
                            </span>
                            <ArrowRight2 size={16} color="#637381" />
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-xs text-gray-400">
                        {t.courseDetailExtra.noLessonsInModule}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-sm text-gray-500 py-4 text-center">
            {t.courseDetailExtra.noLessonsYet}
          </div>
        )}
      </div>
    </div>
  );
};
