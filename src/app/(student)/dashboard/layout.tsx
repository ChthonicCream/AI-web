"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Book,
  FileText,
  Heart,
  History,
  Home,
  LogOut,
  Settings,
  Star,
  User,
} from "lucide-react";
import IconBookWhite from "../../../../public/icons/IconBookWhite";
import {
  DocumentText,
  MessageText,
  NotificationBing,
  Profile2User,
  Tag
} from "iconsax-react";
import { useAuthStore } from "@/store/slices/auth.slice";
import { useStudent } from "@/hooks/queries/dashboard/useStudent";
import { UserType } from "@/models/user.model";
import { Button } from "@/components/ui/button";
import { useTeacher } from "@/hooks/queries/dashboard/useTeacher";
import { InstructorProfile, LearnerProfile } from "@/api/types/intructor.type";
import { useCartStore } from "@/store/slices/cart.slice";
import { Routes } from "@/lib/routes/routes";
import { useT } from "@/lib/i18n/dictionary";
import api from "@/api/api";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { t } = useT();
  const { logout, isTeacher, isAuthenticated, _hasHydrated } = useAuthStore();
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const [mounted, setMounted] = React.useState(false);
  const { clearCart } = useCartStore();
  const [learnerProfileData, setLearnerProfileData] = React.useState<
    LearnerProfile | InstructorProfile | undefined
  >(undefined);

  const { data: teacherData } = useTeacher(user?.id || "", Boolean(isTeacher));
  const { data: studentData } = useStudent(user?.id || "", !isTeacher);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && _hasHydrated && !isAuthenticated) {
      router.push(Routes.login);
    }
  }, [mounted, _hasHydrated, isAuthenticated, router]);

  useEffect(() => {
    if (isTeacher) {
      setLearnerProfileData(teacherData as InstructorProfile);
    } else {
      setLearnerProfileData(studentData as LearnerProfile);
    }
  }, [studentData, teacherData, isTeacher]);

  const isActive = (path: string) => {
    return pathname === path;
  };

  const renderStars = (rating: number | string) => {
    return (
      <div className="flex items-center gap-1 my-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-5 h-5 ${
              star <= Number(rating)
                ? "fill-yellow-400 text-yellow-400"
                : "fill-gray-200 text-gray-200"
            }`}
            color={star <= Number(rating) ? "#fbbf24" : "#e5e7eb"}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="mb-20">
      {/* Colorful Banner/Header */}
      <div className="bg-gradient-to-tr from-primary-main/16  to-secondary-main/16 w-full h-[300px] relative"></div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 -mt-[160px] relative z-10">
        {/* Profile Info Section */}
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/dashboard/banner-profile.png"
            alt="profile banner"
            className="h-[310px] w-full object-cover rounded-xl"
          />
          <div className="absolute bottom-10 md:left-10 left-4 text-center flex items-end justify-between md:right-20">
            <div className="flex md:flex-row flex-col md:items-center  gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  (mounted && user?.avatarUrl) ||
                  "/images/home/figma/avatar-1.png"
                }
                alt={mounted ? user?.fullName || "Avatar" : "Avatar"}
                width={120}
                height={120}
                className="rounded-full border-4 border-white h-[120px] w-[120px] object-cover"
              />
              <div className="flex flex-col items-start">
                <h1 className="text-2xl font-bold mt-4 text-[#FFFFFF]">
                  {mounted ? user?.fullName || t.dashboardExtra.studentRole : ""}
                </h1>
                {mounted && isTeacher ? (
                  <>
                    {renderStars(
                      (learnerProfileData as InstructorProfile)?.data
                        ?.ratingAverage,
                    )}
                    <div className="flex items-center gap-2 text-[#FFFFFF]">
                      <div className="flex items-center mt-2 gap-2 text-[#FFFFFF]">
                        <IconBookWhite />
                        <span className="text-sm text-[#FFFFFF]">
                          {
                            (learnerProfileData as InstructorProfile)?.data
                              ?.totalCourses
                          }{" "}
                          {t.dashboard.coursesCount}
                        </span>
                      </div>
                      <div className="flex items-center mt-2 gap-2 text-[#FFFFFF]">
                        <Profile2User size={20} color="white" />
                        <span className="text-sm text-[#FFFFFF]">
                          {
                            (learnerProfileData as InstructorProfile)?.data
                              ?.totalStudents
                          }{" "}
                          {t.dashboard.studentsCount}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center mt-2 gap-2 text-[#FFFFFF]">
                    <IconBookWhite />
                    <span className="text-sm text-[#FFFFFF]">
                      {isTeacher
                        ? (learnerProfileData as InstructorProfile)?.data
                            ?.totalCourses
                        : (learnerProfileData as LearnerProfile)?.data
                            ?.totalCoursesEnrolled}{" "}
                      {t.dashboard.enrolledCourses}
                    </span>
                  </div>
                )}
              </div>
            </div>
            {isTeacher && (
              <Button className="text-[#FFFFFF]">
                <Link href="/create-courses" className="text-[#FFFFFF]">Tạo khoá học mới</Link>
              </Button>
            )}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-sm font-medium uppercase text-gray-500 mb-4">
              {mounted && user?.fullName
                ? `${t.dashboard.welcome}, ${user.fullName}`
                : t.dashboard.welcome}
            </div>

            <nav className="space-y-1">
              <Link
                href="/dashboard"
                className={`flex items-center px-3 py-3 ${
                  isActive("/dashboard")
                    ? "text-blue-600 bg-[#2F57EF14]"
                    : "text-gray-700 hover:bg-gray-50"
                } rounded-lg`}
              >
                <Home
                  className="w-5 h-5 mr-3"
                  color={isActive("/dashboard") ? "#155dfc" : "#364153"}
                />
                <span
                  className={
                    isActive("/dashboard") ? "font-medium text-blue-600" : ""
                  }
                >
                  {t.dashboard.overview}
                </span>
              </Link>

              <Link
                href="/dashboard/profile"
                className={`flex items-center px-3 py-3 ${
                  isActive("/dashboard/profile")
                    ? "text-blue-600 bg-[#2F57EF14]"
                    : "text-gray-700 hover:bg-gray-50"
                } rounded-lg`}
              >
                <User
                  className="w-5 h-5 mr-3"
                  color={isActive("/dashboard/profile") ? "#155dfc" : "#364153"}
                />
                <span
                  className={
                    isActive("/dashboard/profile")
                      ? "font-medium text-blue-600"
                      : ""
                  }
                >
                  {t.dashboard.profile}
                </span>
              </Link>

              {!isTeacher && (
                <Link
                  href="/dashboard/courses"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/courses")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <Book
                    className="w-5 h-5 mr-3"
                    color={
                      isActive("/dashboard/courses") ? "#155dfc" : "#364153"
                    }
                  />
                  <span
                    className={
                      isActive("/dashboard/courses")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboard.enrolledCourses}
                  </span>
                </Link>
              )}

              {!isTeacher && (
                <Link
                  href="/dashboard/favorites"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/favorites")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <Heart
                    className="w-5 h-5 mr-3"
                    color={
                      isActive("/dashboard/favorites") ? "#155dfc" : "#364153"
                    }
                  />
                  <span
                    className={
                      isActive("/dashboard/favorites")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboard.favorites}
                  </span>
                </Link>
              )}

              <Link
                href="/dashboard/reviews"
                className={`flex items-center px-3 py-3 ${
                  isActive("/dashboard/reviews")
                    ? "text-blue-600 bg-[#2F57EF14]"
                    : "text-gray-700 hover:bg-gray-50"
                } rounded-lg`}
              >
                <Star
                  className="w-5 h-5 mr-3"
                  color={isActive("/dashboard/reviews") ? "#155dfc" : "#364153"}
                />
                <span
                  className={
                    isActive("/dashboard/reviews")
                      ? "font-medium text-blue-600"
                      : ""
                  }
                >
                  {t.dashboard.reviews}
                </span>
              </Link>

              {!isTeacher && (
                <Link
                  href="/dashboard/test-scores"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/test-scores")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <FileText
                    className="w-5 h-5 mr-3"
                    color={
                      isActive("/dashboard/test-scores") ? "#155dfc" : "#364153"
                    }
                  />
                  <span
                    className={
                      isActive("/dashboard/test-scores")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboard.testScores}
                  </span>
                </Link>
              )}

              {!isTeacher && (
                <Link
                  href="/dashboard/purchase-history"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/purchase-history")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <History
                    className="w-5 h-5 mr-3"
                    color={
                      isActive("/dashboard/purchase-history")
                        ? "#155dfc"
                        : "#364153"
                    }
                  />
                  <span
                    className={
                      isActive("/dashboard/purchase-history")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboard.purchaseHistory}
                  </span>
                </Link>
              )}
            </nav>

            {mounted && user?.type === UserType.INSTRUCTOR && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm font-medium uppercase text-gray-500 mb-4">
                  {t.dashboard.instructorSection}
                </div>

                <Link
                  href="/dashboard/my-courses"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/my-courses")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <Book
                    className="w-5 h-5 mr-3"
                    color={
                      isActive("/dashboard/my-courses") ? "#155dfc" : "#364153"
                    }
                  />
                  <span
                    className={
                      isActive("/dashboard/my-courses")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboard.myCourses}
                  </span>
                </Link>

                <Link
                  href="/dashboard/category"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/category")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <Tag
                    className="w-5 h-5 mr-3"
                    color={
                      isActive("/dashboard/category")
                        ? "#155dfc"
                        : "#364153"
                    }
                  />
                  <span
                    className={
                      isActive("/dashboard/category")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboard.categories}
                  </span>
                </Link>

                <Link
                  href="/dashboard/notification"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/notification")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <NotificationBing
                    className="w-5 h-5 mr-3"
                    color={
                      isActive("/dashboard/notification")
                        ? "#155dfc"
                        : "#364153"
                    }
                  />
                  <span
                    className={
                      isActive("/dashboard/notification")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboard.notifications}
                  </span>
                </Link>

                <Link
                  href="/dashboard/test"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/test")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <DocumentText
                    className="w-5 h-5 mr-3"
                    color={isActive("/dashboard/test") ? "#155dfc" : "#364153"}
                  />
                  <span
                    className={
                      isActive("/dashboard/test")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboard.quizzes}
                  </span>
                </Link>

                <Link
                  href="/dashboard/exercise"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/exercise")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <MessageText
                    className="w-5 h-5 mr-3"
                    color={
                      isActive("/dashboard/exercise") ? "#155dfc" : "#364153"
                    }
                  />
                  <span
                    className={
                      isActive("/dashboard/exercise")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboard.exercises}
                  </span>
                </Link>
                <Link
                  href="/dashboard/purchase-approve"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/purchase-approve")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <History
                    className="w-5 h-5 mr-3"
                    color={
                      isActive("/dashboard/purchase-approve")
                        ? "#155dfc"
                        : "#364153"
                    }
                  />
                  <span
                    className={
                      isActive("/dashboard/purchase-approve")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboard.paymentApprove}
                  </span>
                </Link>
                <Link
                  href="/dashboard/analytics"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/analytics")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <FileText
                    className="w-5 h-5 mr-3"
                    color={
                      isActive("/dashboard/analytics") ? "#155dfc" : "#364153"
                    }
                  />
                  <span
                    className={
                      isActive("/dashboard/analytics")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboardExtra.analytics}
                  </span>
                </Link>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="text-sm font-medium uppercase text-gray-500 mb-4">
                {t.dashboard.personalSection}
              </div>

              <nav className="space-y-1">
                <Link
                  href="/dashboard/settings"
                  className={`flex items-center px-3 py-3 ${
                    isActive("/dashboard/settings")
                      ? "text-blue-600 bg-[#2F57EF14]"
                      : "text-gray-700 hover:bg-gray-50"
                  } rounded-lg`}
                >
                  <Settings
                    className="w-5 h-5 mr-3"
                    color={
                      isActive("/dashboard/settings") ? "#155dfc" : "#364153"
                    }
                  />
                  <span
                    className={
                      isActive("/dashboard/settings")
                        ? "font-medium text-blue-600"
                        : ""
                    }
                  >
                    {t.dashboard.settings}
                  </span>
                </Link>

                <div
                  role="presentation"
                  onClick={() => {
                    api.post("/auth/logout").catch(() => {});
                    clearCart();
                    logout();
                    router.push("/");
                  }}
                  className="flex cursor-pointer items-center px-3 py-3 text-gray-700 hover:bg-gray-50 rounded-lg"
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  <span>{t.dashboard.logout}</span>
                </div>
              </nav>
            </div>
          </div>

          {/* Page Content */}
          <div className="md:col-span-3">{children}</div>
        </div>
      </div>
    </div>
  );
}
