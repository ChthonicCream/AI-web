"use client";
import React from "react";
import { RichContent } from "@/components/ui/rich-content";
import { useT } from "@/lib/i18n/dictionary";

interface CourseDetailsProps {
  courseDetail: {
    requirements?: string;
    description: string;
    learningOutcomes?: string;
  };
}

export const CourseDetails: React.FC<CourseDetailsProps> = ({
  courseDetail,
}) => {
  const { t } = useT();
  return (
    <div className="space-y-6 mb-8">
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="text-xl font-bold text-[#212B36] mb-4 pb-3 border-b border-gray-100">
          {t.courseDetail.requirements}
        </h3>
        {courseDetail?.requirements ? (
          <RichContent html={courseDetail.requirements} />
        ) : (
          <p className="text-sm text-gray-500">
            {t.courseDetailExtra.defaultRequirements}
          </p>
        )}
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="text-xl font-bold text-[#212B36] mb-4 pb-3 border-b border-gray-100">
          {t.courseDetail.description}
        </h3>
        {courseDetail?.description ? (
          <RichContent html={courseDetail.description} />
        ) : (
          <p className="text-sm text-gray-500">
            {t.courseDetailExtra.defaultOverview}
          </p>
        )}
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-xl font-bold text-[#212B36] mb-4 pb-3 border-b border-gray-100">
          {t.courseDetail.outcomes}
        </h4>
        {courseDetail?.learningOutcomes ? (
          <RichContent html={courseDetail.learningOutcomes} />
        ) : (
          <p className="text-sm text-gray-500">
            {t.courseDetailExtra.defaultOutcomes}
          </p>
        )}
      </div>
    </div>
  );
};
