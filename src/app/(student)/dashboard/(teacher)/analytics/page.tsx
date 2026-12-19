"use client";

import React, { useEffect, useState } from "react";
import api from "@/api/api";
import { Award, BookOpen, Download, Loader2, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

interface AnalyticsData {
  summary: {
    totalCourses: number;
    totalEnrollments: number;
    avgCompletionRate: number;
    avgQuizScore: number;
    totalCertificates: number;
    totalRevenue: number;
  };
  courses: Array<{
    id: string;
    title: string;
    slug: string;
    language: string;
    status: string;
    enrollments: number;
    avgCompletionRate: number;
    avgQuizScore: number;
    certificates: number;
    revenue: number;
  }>;
}

export default function InstructorAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/cms/analytics")
      .then((res) => setData(res.data))
      .catch(() => {
        toast.error("Không thể tải dữ liệu thống kê.");
      })
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    if (!data) return;
    const headers = [
      "Course Title",
      "Slug",
      "Language",
      "Status",
      "Enrollments",
      "Avg Completion (%)",
      "Avg Quiz Score (%)",
      "Certificates",
      "Revenue (VND)",
    ];
    const escape = (val: string | number) =>
      `"${String(val).replace(/"/g, '""')}"`;
    const rows = data.courses.map((c) =>
      [
        escape(c.title),
        escape(c.slug),
        escape(c.language),
        escape(c.status),
        c.enrollments,
        c.avgCompletionRate,
        c.avgQuizScore,
        c.certificates,
        c.revenue,
      ].join(","),
    );
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-study-hub-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-10 flex items-center justify-center gap-2 text-slate-600">
        <Loader2 className="animate-spin" size={20} />
        Đang tải thống kê...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-slate-500">
        Không có dữ liệu thống kê.
      </div>
    );
  }

  const kpis = [
    { label: "Khóa học", value: data.summary.totalCourses, icon: BookOpen },
    { label: "Học viên đăng ký", value: data.summary.totalEnrollments, icon: Users },
    { label: "Hoàn thành TB", value: `${data.summary.avgCompletionRate}%`, icon: TrendingUp },
    { label: "Điểm Quiz TB", value: `${data.summary.avgQuizScore}%`, icon: TrendingUp },
    { label: "Chứng chỉ đã cấp", value: data.summary.totalCertificates, icon: Award },
    {
      label: "Doanh thu",
      value: `${data.summary.totalRevenue.toLocaleString("vi-VN")}₫`,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Thống kê giảng viên &amp; khóa học
          </h2>
          <p className="text-sm text-slate-500">
            Tổng quan đăng ký, hoàn thành, điểm quiz và doanh thu
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-primary-main px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark cursor-pointer self-start sm:self-auto"
        >
          <Download size={16} />
          Xuất CSV
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-slate-200 text-primary-main">
              <Icon size={20} />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">{label}</div>
              <div className="text-lg font-bold text-slate-900">{value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Khóa học</th>
              <th className="px-4 py-3">Ngôn ngữ</th>
              <th className="px-4 py-3 text-right">Đăng ký</th>
              <th className="px-4 py-3 text-right">Hoàn thành</th>
              <th className="px-4 py-3 text-right">Quiz TB</th>
              <th className="px-4 py-3 text-right">Chứng chỉ</th>
              <th className="px-4 py-3 text-right">Doanh thu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.courses.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">
                  <Link href={`/course/${c.slug}`} className="hover:text-primary-main hover:underline">
                    {c.title}
                  </Link>
                </td>
                <td className="px-4 py-3 uppercase text-xs font-semibold text-slate-600">
                  {c.language}
                </td>
                <td className="px-4 py-3 text-right">{c.enrollments}</td>
                <td className="px-4 py-3 text-right">{c.avgCompletionRate}%</td>
                <td className="px-4 py-3 text-right">{c.avgQuizScore}%</td>
                <td className="px-4 py-3 text-right">{c.certificates}</td>
                <td className="px-4 py-3 text-right font-medium">
                  {c.revenue.toLocaleString("vi-VN")}₫
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
