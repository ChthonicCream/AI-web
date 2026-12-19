"use client";
import React from "react";
import IconTickGreen from "../../../public/icons/IconTickGreen";
import { useT } from "@/lib/i18n/dictionary";

interface ICourseOverview {
  courseDetail?: string[];
}

export const CourseOverview: React.FC<ICourseOverview> = ({ courseDetail }) => {
  const { t } = useT();
  const defaultData = ["Thật nhiều kiến thức mới và bổ ích"];

  const learningPoints =
    Array.isArray(courseDetail) && courseDetail.length > 0
      ? courseDetail
          .map((point) =>
            typeof point === "string"
              ? point.replace(/<[^>]+>/g, "").trim()
              : "",
          )
          .filter(Boolean)
      : defaultData;

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
      <h3 className="text-xl font-bold text-[#212B36] mb-5">
        {t.courseDetail.whatYouLearn}
      </h3>

      <div className="grid md:grid-cols-2 gap-3.5">
        {learningPoints.map((point, index) => (
          <div
            key={index}
            className="flex items-start gap-2.5 rounded-xl bg-[#F8FAFC] border border-gray-100 px-4 py-3"
          >
            <div className="flex-shrink-0 mt-0.5">
              <IconTickGreen />
            </div>
            <p className="text-sm text-[#334155] leading-relaxed">{point}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
