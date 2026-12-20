"use client";

import { useQuizStore } from "@/store/slices/lesson.slice";
import { useEffect, useMemo, useState } from "react";
import { RichContent } from "@/components/ui/rich-content";
import { LessonLangMode, useLanguageStore } from "@/store/slices/language.slice";
import { useT } from "@/lib/i18n/dictionary";
import { useAuthStore } from "@/store/slices/auth.slice";
import api from "@/api/api";
import { Award, CheckCircle2, Circle } from "lucide-react";
import { PythonPlayground } from "@/components/lesson/PythonPlayground";
import toast from "react-hot-toast";

interface IDocumentLessonProps {
  data: any;
  courseId?: string;
  courseTitle?: string;
  completedLessonIds?: string[];
  onProgressUpdate?: (summary: {
    completedCount: number;
    totalLessons: number;
    completionRate: number;
    completedLessonIds: string[];
  }) => void;
}

function downloadCertificateSvg(
  learnerName: string,
  courseTitle: string,
  certCode?: string,
) {
  const safe = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const dateStr = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const verifyLine = certCode
    ? `Verify: ai-hub.ap.vn/verify/${certCode}`
    : "ai-hub.ap.vn";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="100%" stop-color="#1E293B"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="800" fill="url(#bg)"/>
    <rect x="36" y="36" width="1128" height="728" rx="20" fill="none" stroke="#19BFCE" stroke-width="4"/>
    <rect x="52" y="52" width="1096" height="696" rx="14" fill="none" stroke="#6D5DF6" stroke-width="1.5" stroke-dasharray="6 4"/>
    <g font-family="system-ui, -apple-system, sans-serif" text-anchor="middle">
      <text x="600" y="140" fill="#19BFCE" font-size="22" font-weight="700" letter-spacing="4">AI STUDY HUB</text>
      <text x="600" y="230" fill="#F8FAFC" font-size="54" font-weight="800">Certificate of Completion</text>
      <text x="600" y="310" fill="#94A3B8" font-size="24">This certifies that</text>
      <text x="600" y="390" fill="#38BDF8" font-size="48" font-weight="700">${safe(learnerName)}</text>
      <line x1="300" y1="418" x2="900" y2="418" stroke="#334155" stroke-width="2"/>
      <text x="600" y="485" fill="#94A3B8" font-size="24">has successfully completed</text>
      <text x="600" y="548" fill="#F8FAFC" font-size="34" font-weight="700">${safe(courseTitle)}</text>
      <text x="600" y="640" fill="#CBD5E1" font-size="20">Issued on ${safe(dateStr)}</text>
      <text x="600" y="680" fill="#38BDF8" font-size="18" font-weight="600">${safe(verifyLine)}</text>
    </g>
  </svg>`;
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ai-study-hub-certificate-${certCode || Date.now()}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function DocumentLesson({
  data,
  courseId,
  courseTitle,
  completedLessonIds,
  onProgressUpdate,
}: IDocumentLessonProps) {
  const setQuizStarted = useQuizStore((state) => state.setQuizStarted);
  const { lessonLangMode, setLessonLangMode } = useLanguageStore();
  const { t, locale } = useT();
  const { isAuthenticated, user } = useAuthStore();

  const [progress, setProgress] = useState<{
    completedCount: number;
    totalLessons: number;
    completionRate: number;
    completedLessonIds: string[];
  } | null>(null);
  const [certCode, setCertCode] = useState<string>("");
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    setQuizStarted(false);
  }, [setQuizStarted]);

  useEffect(() => {
    if (!isAuthenticated || !courseId) return;
    api
      .get(`/courses/${courseId}/progress`)
      .then((res) => {
        if (res.data) setProgress(res.data);
      })
      .catch(() => {
        // Optional progress fetch
      });
  }, [isAuthenticated, courseId, data?.id]);

  const html = data?.htmlContent || "";
  const isBilingual = html.includes("lang-vi") && html.includes("lang-en");
  const modeClass = isBilingual ? `lang-mode-${lessonLangMode}` : "";
  const hasPythonSnippet = useMemo(
    () => html.includes("language-python"),
    [html],
  );

  const isCompleted = Boolean(
    data?.id &&
      (completedLessonIds
        ? completedLessonIds.includes(data.id)
        : progress?.completedLessonIds?.includes(data.id)),
  );

  const handleMarkComplete = async () => {
    if (!courseId || !data?.id || !isAuthenticated) return;
    setMarking(true);
    const nextCompleted = !isCompleted;
    try {
      const res = await api.post(
        `/courses/${courseId}/lessons/${data.id}/complete`,
        { completed: nextCompleted },
      );
      if (res.data) {
        setProgress(res.data);
        onProgressUpdate?.(res.data);
        toast.success(
          nextCompleted
            ? locale === "en"
              ? `Lesson completed! (${res.data.completionRate}%)`
              : `Đã hoàn thành bài học! (${res.data.completionRate}%)`
            : locale === "en"
              ? `Marked incomplete (${res.data.completionRate}%)`
              : `Đã bỏ đánh dấu hoàn thành (${res.data.completionRate}%)`,
        );
      }
    } catch {
      toast.error(
        locale === "en"
          ? "Could not save progress."
          : "Không thể lưu tiến độ học.",
      );
    } finally {
      setMarking(false);
    }
  };

  const handleDownloadCert = async () => {
    let code = certCode;
    if (courseId && !code) {
      try {
        const res = await api.get(`/courses/${courseId}/certificate`);
        if (res.data?.code) {
          code = res.data.code;
          setCertCode(code);
        }
      } catch {
        // Fallback to local SVG without server code
      }
    }
    downloadCertificateSvg(
      user?.fullName || "Learner",
      courseTitle || "AI Study Hub Course",
      code,
    );
  };

  const modes: Array<{ key: LessonLangMode; label: string }> = [
    { key: "both", label: t.lessonExtra.langBoth },
    { key: "vi", label: t.lessonExtra.langVi },
    { key: "en", label: t.lessonExtra.langEn },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
        {/* Progress bar */}
        {isAuthenticated && progress && (
          <div className="mb-5 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex-1">
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                <span>{t.lesson.courseProgress}</span>
                <span>
                  {progress.completedCount}/{progress.totalLessons} ({progress.completionRate}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-primary-main transition-all duration-300"
                  style={{ width: `${progress.completionRate}%` }}
                />
              </div>
            </div>
            {progress.completionRate >= 100 && (
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadCert}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
                >
                  <Award size={15} />
                  {t.lesson.downloadCert}
                </button>
                {certCode && (
                  <a
                    href={`/verify/${certCode}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-cyan-700 hover:underline"
                  >
                    Verify
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 pb-4 border-b border-gray-100">
          <h1 className="text-2xl md:text-3xl font-bold text-[#212B36]">
            {data?.title}
          </h1>
          {isBilingual && (
            <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start sm:self-auto flex-shrink-0">
              {modes.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setLessonLangMode(m.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    lessonLangMode === m.key
                      ? "bg-white text-[#0F172A] shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {html ? (
          <RichContent html={html} className={modeClass} />
        ) : (
          <p className="text-gray-500 text-sm">{t.lesson.noContent}</p>
        )}

        {hasPythonSnippet && <PythonPlayground locale={locale} />}

        {/* Mark Complete CTA */}
        {isAuthenticated && courseId && data?.id && (
          <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
            <button
              type="button"
              disabled={marking}
              onClick={handleMarkComplete}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer transition-colors ${
                isCompleted
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-primary-main text-white hover:bg-primary-dark"
              }`}
            >
              {isCompleted ? <CheckCircle2 size={18} /> : <Circle size={18} />}
              {isCompleted ? t.lesson.completed : t.lesson.markComplete}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
