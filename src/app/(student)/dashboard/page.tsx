"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import IconBookDashBoard from "../../../../public/icons/dashboard/IconBookDashBoard";
import IconBookOrange from "../../../../public/icons/dashboard/IconBookOrange";
import IconBookGreen from "../../../../public/icons/dashboard/IconBookGreen";
// import TableMyCourse from "@/components/dashboard/component/TableMyCourse";
import { useAuthStore } from "@/store/slices/auth.slice";
import { useStudent } from "@/hooks/queries/dashboard/useStudent";
import { useTeacher } from "@/hooks/queries/dashboard/useTeacher";
import { MoneyRecive, Profile2User } from "iconsax-react";
import { Book } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import ChartRevenue from "@/components/dashboard/ChartRevenue";
import { useT } from "@/lib/i18n/dictionary";

function DashboardPage() {
  const { t } = useT();
  const { isTeacher, user } = useAuthStore();
  const { data: learnerProfileData, isLoading: isLoadingStudent } = useStudent(user?.id || "", !isTeacher);
  const { data: teacherData, isLoading: isLoadingTeacher } = useTeacher(user?.id || "", Boolean(isTeacher));

  return (
    <>
      <div className="bg-white shadow h-max rounded-2xl">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold mb-6">{t.dashboard.overview}</h2>
        </div>

        {/* Statistics Cards */}
        {isTeacher ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-4 pb-4 pt-6">
            {isLoadingTeacher ? (
              // Loading skeleton for teacher cards
              <>
                {[1, 2, 3].map((index) => (
                  <Card key={index} className="bg-[#919EAB14] border-0">
                    <CardContent className="flex flex-col items-center pt-6">
                      <div className="w-24 h-24 bg-gray-200 rounded-xl mb-4 animate-pulse"></div>
                      <div className="w-16 h-12 bg-gray-200 rounded mb-2 animate-pulse"></div>
                      <div className="w-24 h-4 bg-gray-200 rounded animate-pulse"></div>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : (
              <>
            {/* Card 1 */}
            <Card className="bg-[#919EAB14] border-0">
              <CardContent className="flex flex-col items-center pt-6">
                <div className="w-24 h-24 flex items-center justify-center bg-[#F4433629] rounded-xl mb-4">
                  <Profile2User size={24} color="#F44336" />
                </div>
                <h3 className="text-5xl font-bold text-red-500">
                  {teacherData?.data.totalStudents}
                </h3>
                <p className="mt-2 text-sm text-center">{t.dashboard.studentsCount}</p>
              </CardContent>
            </Card>

            {/* Card 2 */}
            <Card className="bg-[#919EAB14] border-0">
              <CardContent className="flex flex-col items-center pt-6">
                <div className="w-24 h-24 flex items-center justify-center bg-[#D14EA829] rounded-xl mb-4">
                  <Book size={24} color="#D14EA8" />
                </div>
                <h3 className="text-5xl font-bold text-[#D14EA8]">
                  {teacherData?.data.totalCourses}
                </h3>
                <p className="mt-2 text-sm text-center">{t.dashboard.coursesCount}</p>
              </CardContent>
            </Card>

            {/* Card 3 */}
            <Card className="bg-[#919EAB14] border-0">
              <CardContent className="flex flex-col items-center pt-6 break-all h-full">
                <div className="w-24 h-24 flex items-center justify-center bg-[#2F57EF29] rounded-xl mb-4">
                  <MoneyRecive size={24} color="#2F57EF" />
                </div>
                <div className="flex-1 text-3xl font-bold text-primary-main">
                  {teacherData?.data.totalMoney
                    ? formatCurrency(teacherData?.data.totalMoney)
                    : 0}
                </div>
                <p className="mt-2 text-sm text-center">
                  {t.dashboardExtra.analytics} (VNĐ)
                </p>
              </CardContent>
            </Card>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-4 pb-4 pt-6">
            {isLoadingStudent ? (
              // Loading skeleton for student cards
              <>
                {[1, 2, 3].map((index) => (
                  <Card key={index} className="bg-gray-50 border-0">
                    <CardContent className="flex flex-col items-center pt-6">
                      <div className="w-24 h-24 bg-gray-200 rounded-xl mb-4 animate-pulse"></div>
                      <div className="w-16 h-12 bg-gray-200 rounded mb-2 animate-pulse"></div>
                      <div className="w-24 h-4 bg-gray-200 rounded animate-pulse"></div>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : (
              <>
            {/* Card 1 */}
            <Card className="bg-blue-50 border-0">
              <CardContent className="flex flex-col items-center pt-6">
                <div className="w-24 h-24 flex items-center justify-center bg-blue-100 rounded-xl mb-4">
                  <IconBookDashBoard />
                </div>
                <h3 className="text-5xl font-bold text-blue-500">
                  {learnerProfileData?.data.totalCoursesEnrolled}
                </h3>
                <p className="mt-2 text-sm text-center">{t.dashboardExtra.enrolledStat}</p>
              </CardContent>
            </Card>

            {/* Card 2 */}
            <Card className="bg-amber-50 border-0">
              <CardContent className="flex flex-col items-center pt-6">
                <div className="w-24 h-24 flex items-center justify-center bg-amber-100 rounded-xl mb-4">
                  <IconBookOrange />
                </div>
                <h3 className="text-5xl font-bold text-amber-500">
                  {learnerProfileData?.data.totalCoursesInProgress}
                </h3>
                <p className="mt-2 text-sm text-center">{t.dashboardExtra.inProgressStat}</p>
              </CardContent>
            </Card>

            {/* Card 3 */}
            <Card className="bg-green-50 border-0">
              <CardContent className="flex flex-col items-center pt-6">
                <div className="w-24 h-24 flex items-center justify-center bg-green-100 rounded-xl mb-4">
                  <IconBookGreen />
                </div>
                <h3 className="text-5xl font-bold text-green-500">
                  {learnerProfileData?.data.totalCoursesCompleted}
                </h3>
                <p className="mt-2 text-sm text-center">{t.dashboardExtra.completedStat}</p>
              </CardContent>
            </Card>
              </>
            )}
          </div>
        )}
      </div>

      {isTeacher && (
        <div className="bg-white shadow h-max rounded-2xl mt-10">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold mb-6">Thống kê doanh thu</h2>
          </div>
          <ChartRevenue />

        </div>
      )}

    </>
  );
}

export default DashboardPage;
