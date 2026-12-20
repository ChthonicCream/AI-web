import React from "react";
import IconBook from "../../../../public/icons/IconBook";
import IconUser from "../../../../public/icons/IconUser";
import { Edit, Trash } from "iconsax-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/slices/auth.slice";
import { useT } from "@/lib/i18n/dictionary";
import {
  formatInstructorLabel,
  localizeBadge,
  localizeCategoryTitle,
  localizeCourseTitle,
} from "@/lib/i18n/courseTitles";

interface CourseCardProps {
  courseId?: string;
  badge?: string;
  language?: string;
  title: string;
  imageUrl: string;
  category: string;
  courseName: string;
  instructor: string;
  lessonCount: number;
  studentCount: number;
  currentPrice?: string;
  originalPrice?: string;
  gridNUmber?: number;
  slug?: string;
  isFree?: boolean;
  onDelete?: (id: string, title: string) => void;
}

function CourseCard({
  courseId,
  badge,
  language,
  title,
  slug,
  imageUrl,
  category,
  courseName,
  instructor,
  lessonCount,
  studentCount,
  currentPrice,
  originalPrice,
  isFree,
  gridNUmber = 3,
  onDelete,
}: CourseCardProps) {
  const router = useRouter();
  const user = useAuthStore();
  const { t, locale } = useT();
  const displayTitle = localizeCourseTitle(slug, courseName || title, locale);
  const displayCategory = localizeCategoryTitle(category, category, locale);
  const displayBadge = localizeBadge(badge, locale);
  const displayInstructor = formatInstructorLabel(
    instructor,
    t.catalog.instructorPrefix,
  );

  const getBadgeColor = () => {
    switch (badge) {
      case "NEW":
        return "bg-cyan-400";
      case "BEST_SELLER":
        return "bg-green-500";
      case "FEATURED":
        return "bg-red-500";
      case "HOT":
        return "bg-yellow-500";
      default:
        return "bg-cyan-400";
    }
  };

  const onNavigateEditCourse = (event: any) => {
    event.stopPropagation();
    event.preventDefault();
    router.push(`/create-courses?slug=${slug}`);
  };

  const handleCourseClick = (courseId: string) => {
    router.push(`/course/${courseId}`);
  };

  const langBadge =
    language === "en"
      ? { text: "EN", cls: "bg-indigo-600/90 text-white" }
      : language === "bilingual"
        ? { text: "VI + EN", cls: "bg-slate-900/80 text-cyan-200" }
        : language === "vi"
          ? { text: "VI", cls: "bg-slate-900/75 text-white" }
          : null;

  return (
    <div
      onClick={() => handleCourseClick(slug as string)}
      className="p-2 bg-white flex cursor-pointer flex-col rounded-2xl overflow-hidden shadow-md hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
    >
      {/* Card Title with Image */}
      <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-950">
        {/* Course image */}
        <img
          src={imageUrl}
          alt={displayTitle}
          className="object-contain w-full h-full"
        />

        {langBadge && (
          <div
            className={`absolute top-3 left-3 ${langBadge.cls} text-[11px] font-bold px-2.5 py-1 rounded-md backdrop-blur-sm`}
          >
            {langBadge.text}
          </div>
        )}

        {/* Badge */}
        {badge && (
          <div
            className={`absolute top-3 right-3 ${getBadgeColor()} text-[#FFFFFF] text-xs font-bold px-2 py-1 rounded`}
          >
            {displayBadge}
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 bg-white">
        <div className="text-blue-600 text-sm mb-2 truncate">{displayCategory}</div>
        <h4 className="font-semibold text-lg mb-2 truncate w-full" title={displayTitle}>
          {displayTitle}
        </h4>
        <div className="text-gray-600 text-sm mb-2 truncate">{displayInstructor}</div>

        <div className="flex items-center gap-4 text-sm mb-3">
          <div className="flex items-center text-gray-500">
            <span className="mr-1">
              <IconBook />
            </span>{" "}
            {lessonCount} {t.catalog.lessons}
          </div>
          <div className="flex items-center text-gray-500">
            <span className="mr-1">
              <IconUser />
            </span>{" "}
            {studentCount} {t.catalog.students}
          </div>
        </div>
        {(Number(currentPrice || 0) === 0 && Number(originalPrice || 0) === 0) || isFree ? (
          <div className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
            {t.catalog.freeBadge}
          </div>
        ) : (
          <div className="flex items-center">
            {currentPrice && (
              <span className="text-lg font-medium mr-2">{currentPrice}₫</span>
            )}

            {originalPrice && (
              <span className="text-gray-400 line-through text-sm">
                {originalPrice}₫
              </span>
            )}
          </div>
        )}

        {user?.user?.type === "instructor" && (
          <div className="mt-4 flex items-center gap-2">
            <Button
              type="button"
              onClick={(event) => onNavigateEditCourse(event)}
              className="hover:bg-secondary/24 cursor-pointer flex items-center w-fit min-w-6 h-7 gap-1.5 bg-secondary/16 rounded-lg px-2.5"
            >
              <Edit size={16} color="#637381" />
              <span className="text-secondary text-sm font-bold">{t.catalogExtra.edit}</span>
            </Button>
            {courseId && onDelete && (
              <Button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  event.preventDefault();
                  onDelete(courseId, title);
                }}
                className="hover:bg-red-100 cursor-pointer flex items-center w-fit min-w-6 h-7 gap-1.5 bg-red-50 rounded-lg px-2.5"
              >
                <Trash size={16} color="#F44336" />
                <span className="text-[#F44336] text-sm font-bold">{t.catalogExtra.delete}</span>
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CourseCard;
