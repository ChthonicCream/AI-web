"use client";

import React from "react";
import { Loader2, Star } from "lucide-react";
import { useAuthStore } from "@/store/slices/auth.slice";
import { useReviewUser } from "@/hooks/queries/dashboard/useStudent";
import { useT } from "@/lib/i18n/dictionary";

interface Review {
  id: string;
  courseName: string;
  rating: number;
  reviewCount: number;
  content: string;
  title: string;
  createdAt: string;
}

function ReviewsPage() {
  const user = useAuthStore((s) => s.user);
  const { t } = useT();
  const { data: reviewUserData, isLoading } = useReviewUser(user?.id || "");

  const reviews: Review[] =
    reviewUserData?.data?.map((review: any) => ({
      id: review.id,
      courseName: review.course?.title || "AI Study Hub Course",
      rating: review.rating,
      reviewCount: review.course?.ratingCnt || 0,
      content: review.content,
      title: review.title,
      createdAt: review.createdAt,
    })) || [];

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-5 h-5 ${
            star <= rating
              ? "fill-yellow-400 text-yellow-400"
              : "fill-gray-200 text-gray-200"
          }`}
          color={star <= rating ? "#fbbf24" : "#e5e7eb"}
        />
      ))}
    </div>
  );

  return (
    <div className="bg-white shadow h-max p-6 rounded-2xl min-w-0">
      <h2 className="text-2xl font-semibold mb-6">
        {t.dashboardExtra.reviewsTitle}
      </h2>

      {isLoading && (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="animate-spin text-gray-400" />
          <span className="ml-2 text-gray-500">{t.catalog.loading}</span>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[480px]">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-4 px-2 text-gray-600 font-medium">
                {t.dashboardExtra.courseCol}
              </th>
              <th className="text-left py-4 px-2 text-gray-600 font-medium">
                {t.dashboardExtra.reviewsTitle}
              </th>
              <th className="text-left py-4 px-2 text-gray-600 font-medium">
                {t.dashboardExtra.contentCol}
              </th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((review) => (
              <tr
                key={review.id}
                className="border-b border-dashed border-gray-100"
              >
                <td className="py-5 px-2">
                  <div className="text-gray-900 font-medium">
                    {review.courseName}
                  </div>
                </td>
                <td className="py-5 px-2">{renderStars(review.rating)}</td>
                <td className="py-5 px-2">
                  <div className="text-sm text-gray-600 line-clamp-2 max-w-xs">
                    {review.content || t.dashboardExtra.noInfo}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!isLoading && reviews.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">{t.dashboardExtra.reviewsEmpty}</p>
        </div>
      )}
    </div>
  );
}

export default ReviewsPage;
