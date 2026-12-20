"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/slices/auth.slice";
import { useAttemptsUser } from "@/hooks/queries/dashboard/useStudent";
import { formatDateToCustomString } from "@/until";
import { useT } from "@/lib/i18n/dictionary";

function TestScoresPage() {
  const user = useAuthStore((s) => s.user);
  const isTeacher = useAuthStore((s) => s.isTeacher);
  const { t } = useT();

  const { data: attemptsData, isLoading: isLoadingAttempts } = useAttemptsUser(
    user?.id || "",
    !isTeacher,
  );

  const renderResultBadge = (isPassed: boolean) => (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium ${
        isPassed ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
      }`}
    >
      {isPassed ? t.dashboardExtra.passed : t.dashboardExtra.failed}
    </span>
  );

  return (
    <div className="bg-white shadow h-max p-6 rounded-2xl min-w-0">
      <div className="border-b border-gray-200 mb-6">
        <div className="flex space-x-8">
          <button
            type="button"
            className="pb-3 px-1 border-b-2 font-medium text-sm border-black text-black"
          >
            {t.dashboardExtra.testScoresTitle}
          </button>
        </div>
      </div>

      {isLoadingAttempts && (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="animate-spin text-gray-400" />
          <span className="ml-2 text-gray-500">
            {t.dashboardExtra.testScoresLoading}
          </span>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[520px]">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-4 px-2 text-gray-600 font-medium">
                {t.dashboardExtra.courseCol}
              </th>
              <th className="text-center py-4 px-2 text-gray-600 font-medium whitespace-nowrap">
                {t.dashboardExtra.questionsCol}
              </th>
              <th className="text-center py-4 px-2 text-gray-600 font-medium whitespace-nowrap">
                {t.dashboardExtra.totalMarksCol}
              </th>
              <th className="text-center py-4 px-2 text-gray-600 font-medium whitespace-nowrap">
                {t.dashboardExtra.correctCol}
              </th>
              <th className="text-center py-4 px-2 text-gray-600 font-medium whitespace-nowrap">
                {t.dashboardExtra.resultCol}
              </th>
            </tr>
          </thead>
          <tbody>
            {attemptsData?.data?.map((test) => (
              <tr key={test.id} className="border-b border-gray-100">
                <td className="py-5 px-2">
                  <div className="text-gray-900 font-medium mb-1">
                    {test.courseTitle}
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatDateToCustomString(test.attemptAt)}
                  </div>
                </td>
                <td className="py-5 px-2 text-center font-medium text-gray-900">
                  {test.totalAnswer}
                </td>
                <td className="py-5 px-2 text-center font-medium text-gray-900">
                  {test.score}
                </td>
                <td className="py-5 px-2 text-center font-medium text-gray-900">
                  {test.correctAnswer}
                </td>
                <td className="py-5 px-2 text-center">
                  {renderResultBadge(Boolean(test.isPassed))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!isLoadingAttempts && (!attemptsData?.data || attemptsData.data.length === 0) && (
        <div className="text-center py-12">
          <p className="text-gray-500">{t.dashboardExtra.testScoresEmpty}</p>
        </div>
      )}
    </div>
  );
}

export default TestScoresPage;
