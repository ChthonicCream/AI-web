import React from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Book, Users } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useCourseBySlug, useModule } from "@/hooks/queries/course/useCourses";
import { useT } from "@/lib/i18n/dictionary";
import {
  formatInstructorLabel,
  localizeCategoryTitle,
  localizeCourseTitle,
} from "@/lib/i18n/courseTitles";

interface EnrolledCourseCardProps {
  imageUrl: string;
  category: string;
  courseName: string;
  instructor: string;
  lessonCount: number;
  studentCount: number;
  progress: number;
  status: "in-progress" | "completed";
  onEdit?: () => void;
  slug: string;
}

function EnrolledCourseCard({
  imageUrl,
  category,
  courseName,
  instructor,
  lessonCount,
  studentCount,
  progress,
  status,
  onEdit,
  slug,
}: EnrolledCourseCardProps) {
  const router = useRouter();
  const { t, locale } = useT();
  const { data: courseDetail } = useCourseBySlug(slug);
  const {
    data: moduleData,
    isLoading,
  } = useModule(courseDetail?.id || "");

  const displayName = localizeCourseTitle(slug, courseName, locale);
  const displayCategory = localizeCategoryTitle(category, category, locale);
  const displayInstructor = formatInstructorLabel(
    instructor,
    t.catalog.instructorPrefix,
  );

  const handleLearn = () => {
    if (isLoading) {
      toast.error(t.dashboardExtra.loadingLessons);
      return;
    }
    if (moduleData?.data && moduleData?.data?.length > 0) {
      router.push(
        `/lesson?course=${slug}&module=${moduleData?.data?.[0]?.id}&lesson=${moduleData?.data?.[0]?.lessons?.[0]?.id}`,
      );
    } else {
      toast.error(t.dashboardExtra.noLessons);
    }
  };

  return (
    <div
      role="presentation"
      onClick={handleLearn}
      className="bg-white rounded-lg overflow-hidden shadow-md cursor-pointer border border-gray-200 hover:-translate-y-0.5 hover:shadow-lg transition-all"
    >
      {/* Course Image */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
        <img
          src={imageUrl}
          alt={displayName}
          className="w-full h-full object-contain"
        />
      </div>

      {/* Card Content */}
      <div className="p-4">
        <div className="text-blue-600 text-sm mb-2 truncate">{displayCategory}</div>
        <h4 className="font-semibold text-lg mb-2 line-clamp-2" title={displayName}>
          {displayName}
        </h4>
        <div className="text-gray-600 text-sm mb-3 truncate">{displayInstructor}</div>

        <div className="flex items-center gap-4 text-sm mb-4">
          <div className="flex items-center text-gray-500">
            <Book className="w-4 h-4 mr-1" />
            {lessonCount} {t.catalog.lessons}
          </div>
          <div className="flex items-center text-gray-500">
            <Users className="w-4 h-4 mr-1" />
            {studentCount} {t.catalog.students}
          </div>
        </div>

        {/* Progress Section */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">{t.dashboardExtra.completedPrefix}:</span>
            <span className="text-sm font-medium">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Action Button */}
        <div className="flex justify-between items-center">
          {status === "completed" ? (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onEdit?.();
              }}
              className="text-gray-600 border-gray-300"
            >
              {t.dashboardExtra.editCourse}
            </Button>
          ) : (
            <Button
              variant="default"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleLearn();
              }}
              className="bg-gray-800 hover:bg-gray-700 text-[#FFFFFF]"
            >
              {t.dashboardExtra.continueLearning}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default EnrolledCourseCard;
