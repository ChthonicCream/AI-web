import React, { useState } from "react";
import Image from "next/image";
import { ArrowDown2, ArrowUp2 } from "iconsax-react";
import IconUser from "../../../public/icons/IconUser";
import IconVideo from "../../../public/icons/IconVideo";
import { useT } from "@/lib/i18n/dictionary";
import { getAccountAvatar } from "@/lib/avatar";

interface CourseInstructorProps {
  courseDetail: {
    owner: {
      fullName: string;
    };
  };
  instructorProfileData?: {
    data?: {
      totalReviews?: string;
      ratingAverage?: string;
      bio?: string;
      skill?: string;
      totalCourses?: number;
      totalStudents?: number;
      avatarUrl?: string;
    };
  };
}

export const CourseInstructor: React.FC<CourseInstructorProps> = ({
  courseDetail,
  instructorProfileData,
}) => {
  const [showFullBio, setShowFullBio] = useState(false);
  const { t } = useT();

  return (
    <div className="bg-white p-6 rounded-lg border shadow border-gray-100 mb-8">
      <h3 className="text-xl font-bold mb-6">
        {t.courseDetailExtra.instructorHeading}
      </h3>
      <div className="flex flex-col">
        <div className="flex gap-4 mb-4">
          <div className="w-20 h-20 rounded-full bg-gray-100 flex-shrink-0 overflow-hidden relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getAccountAvatar({
                id: (courseDetail?.owner as any)?.id,
                email: (courseDetail?.owner as any)?.email,
                fullName: courseDetail?.owner?.fullName,
                type: "instructor",
                avatarUrl: instructorProfileData?.data?.avatarUrl,
              })}
              alt={courseDetail.owner.fullName}
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <div>
            <h4 className="font-bold text-lg">
              {courseDetail?.owner?.fullName}
            </h4>
            <p className="text-gray-600 mb-2">
              {instructorProfileData?.data?.skill ||
                t.courseDetailExtra.instructorRole}
            </p>
            <div className="flex flex-wrap gap-4 items-center mt-2">
              <div className="flex items-center gap-1">
                <span className="text-yellow-500">★</span>
                <span className="text-sm text-gray-600">
                  {instructorProfileData?.data?.totalReviews}{" "}
                  {t.courseDetailExtra.reviewsCountLabel}
                </span>
              </div>
              <div className="bg-[#919EAB29] p-1 rounded">
                <span className="text-sm text-gray-500 font-semibold">
                  {instructorProfileData?.data?.ratingAverage}{" "}
                  {t.courseDetailExtra.ratingLabel}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <IconUser />
                <span className="text-sm text-gray-600">
                  {instructorProfileData?.data?.totalStudents}{" "}
                  {t.courseDetailExtra.learnersLabel}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <IconVideo />
                <span className="text-sm text-gray-600">
                  {instructorProfileData?.data?.totalCourses}{" "}
                  {t.courseDetailExtra.coursesCountLabel}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={`mt-4 ${!showFullBio ? "line-clamp-3" : ""}`}>
          <p className="text-gray-600">{instructorProfileData?.data?.bio}</p>
        </div>

        {instructorProfileData?.data?.bio && (
          <button
            type="button"
            onClick={() => setShowFullBio(!showFullBio)}
            className="text-primary-main flex items-center gap-2 mt-4 font-medium cursor-pointer"
          >
            {showFullBio
              ? t.courseDetailExtra.showLess
              : t.courseDetailExtra.showMore}
            {!showFullBio ? (
              <ArrowDown2 size="20" color="#2F57EF" />
            ) : (
              <ArrowUp2 size="20" color="#2F57EF" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};
