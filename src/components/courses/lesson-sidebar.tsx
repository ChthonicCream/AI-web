"use client";

import React, { useMemo, useState } from "react";
import IconLessonVideo from "../../../public/icons/lessson/IconLessonVideo";
import IconLessonDoc from "../../../public/icons/lessson/IconLessonDoc";
import IconLessonQuiz from "../../../public/icons/lessson/IconLessonQuiz";
import IconLessonVideoActive from "../../../public/icons/lessson/IconLessonVideoActive";
import IconLessonDocActive from "../../../public/icons/lessson/IconLessonDocActive";
import IconLessonQuizActive from "../../../public/icons/lessson/IconLessonQuizActive";
import IconLessonExerciseActive from "../../../public/icons/lessson/IconLessonExerciseActive";
import IconLessonExercise from "../../../public/icons/lessson/IconLessonExercise";
import { ArrowLeft2 } from "iconsax-react";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/dictionary";

interface Lesson {
  id: string;
  title: string;
  duration: string;
  type: string;
  active?: boolean;
  isCompleted?: boolean;
}

interface Section {
  id: string;
  title: string;
  expanded: boolean;
  lessons: Lesson[];
  progress?: string;
}

interface LessonSidebarProps {
  sections: Section[];
  onToggleSection: (sectionId: string) => void;
  onSelectLesson: (lesson: Lesson) => void;
}

const LessonSidebar: React.FC<LessonSidebarProps> = ({
  sections,
  onToggleSection,
  onSelectLesson,
}) => {
  const router = useRouter();
  const { t } = useT();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sections;
    return sections
      .map((s) => ({
        ...s,
        expanded: true,
        lessons: s.lessons.filter((l) => l.title.toLowerCase().includes(q)),
      }))
      .filter((s) => s.lessons.length > 0);
  }, [sections, searchQuery]);

  const renderIconLessonType = (type: string, active: boolean) => {
    switch (type) {
      case "video":
        return active ? <IconLessonVideoActive /> : <IconLessonVideo />;
      case "doc":
        return active ? <IconLessonDocActive /> : <IconLessonDoc />;
      case "quiz":
        return active ? <IconLessonQuizActive /> : <IconLessonQuiz />;
      case "exercise":
        return active ? <IconLessonExerciseActive /> : <IconLessonExercise />;
      default:
        return null;
    }
  };

  return (
    <div className="w-[320px] sm:w-[350px] bg-white border-r border-gray-200 overflow-y-auto h-full">
      <div className="p-4">
        <div className="flex gap-3 justify-between items-center mb-4">
          <div
            role="presentation"
            onClick={() => router.back()}
            className="bg-primary-main shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full cursor-pointer hover:bg-primary-light transition-colors duration-300 text-[#FFFFFF] font-semibold text-sm"
          >
            <ArrowLeft2 size="18" color="#FFFFFF" />
            {t.lessonExtra.exit}
          </div>
          <div className="relative flex-1 min-w-0">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.lessonExtra.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="absolute left-2.5 top-2.5">
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {filteredSections.map((section) => (
            <div
              key={section.id}
              className="border border-gray-100 rounded-lg overflow-hidden"
            >
              <div
                className={`flex justify-between items-center p-3 cursor-pointer gap-2 ${
                  section.expanded ? "bg-blue-50" : "bg-white"
                }`}
                onClick={() => onToggleSection(section.id)}
              >
                <div className="flex items-center min-w-0 gap-2">
                  <span className="text-sm font-semibold truncate">
                    {section.title}
                  </span>
                  {section.progress && (
                    <span className="shrink-0 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                      {section.progress}
                    </span>
                  )}
                </div>
                <svg
                  className={`w-5 h-5 shrink-0 text-gray-500 transition-transform ${
                    section.expanded ? "transform rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>

              {section.expanded && (
                <div className="bg-white">
                  {section.lessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className={`flex p-3 border-t border-gray-100 cursor-pointer ${
                        lesson.active ? "bg-blue-50" : ""
                      }`}
                      onClick={() => onSelectLesson(lesson)}
                    >
                      <div className="flex flex-1 justify-between items-start gap-2">
                        <div className="flex gap-2 min-w-0">
                          <div className="flex items-center gap-2 shrink-0 mt-0.5">
                            {renderIconLessonType(
                              lesson.type,
                              lesson.active || false,
                            )}
                          </div>
                          <p
                            className={`text-sm ${lesson.active ? "text-primary-main font-medium" : ""}`}
                          >
                            {lesson.title}
                          </p>
                        </div>

                        <div className="flex-shrink-0 mt-0.5">
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                              lesson?.isCompleted
                                ? "bg-green-500 border-green-500"
                                : "border-gray-300"
                            }`}
                          >
                            {lesson?.isCompleted && (
                              <svg
                                className="w-3 h-3 text-[#FFFFFF]"
                                fill="white"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LessonSidebar;
