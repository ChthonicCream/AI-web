import React from "react";
import { RichContent } from "@/components/ui/rich-content";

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
  return (
    <div className="space-y-6 mb-8">
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="text-xl font-bold text-[#212B36] mb-4 pb-3 border-b border-gray-100">
          Yêu cầu đầu vào
        </h3>
        {courseDetail?.requirements ? (
          <RichContent html={courseDetail.requirements} />
        ) : (
          <p className="text-sm text-gray-500">
            Không yêu cầu kiến thức nền tảng phức tạp.
          </p>
        )}
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="text-xl font-bold text-[#212B36] mb-4 pb-3 border-b border-gray-100">
          Mô tả chi tiết khóa học
        </h3>
        {courseDetail?.description ? (
          <RichContent html={courseDetail.description} />
        ) : (
          <p className="text-sm text-gray-500">Đang cập nhật mô tả khóa học.</p>
        )}
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-xl font-bold text-[#212B36] mb-4 pb-3 border-b border-gray-100">
          Kết quả đạt được sau khóa học
        </h4>
        {courseDetail?.learningOutcomes ? (
          <RichContent html={courseDetail.learningOutcomes} />
        ) : (
          <p className="text-sm text-gray-500">
            Nắm vững kiến thức nền tảng và hoàn thành dự án thực hành cuối khóa.
          </p>
        )}
      </div>
    </div>
  );
};
