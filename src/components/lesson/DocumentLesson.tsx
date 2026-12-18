import { useQuizStore } from "@/store/slices/lesson.slice";
import { useEffect } from "react";
import { RichContent } from "@/components/ui/rich-content";
import { LessonLangMode, useLanguageStore } from "@/store/slices/language.slice";

interface IDocumentLessonProps {
  data: any;
}

export default function DocumentLesson({ data }: IDocumentLessonProps) {
  const setQuizStarted = useQuizStore((state) => state.setQuizStarted);
  const { lessonLangMode, setLessonLangMode } = useLanguageStore();

  useEffect(() => {
    setQuizStarted(false);
  }, [setQuizStarted]);

  const html = data?.htmlContent || "";
  const isBilingual = html.includes("lang-vi") && html.includes("lang-en");
  const modeClass = isBilingual ? `lang-mode-${lessonLangMode}` : "";

  const modes: Array<{ key: LessonLangMode; label: string }> = [
    { key: "both", label: "Song ngữ (VI + EN)" },
    { key: "vi", label: "Tiếng Việt" },
    { key: "en", label: "English" },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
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
          <p className="text-gray-500 text-sm">
            Bài học này chưa có nội dung văn bản.
          </p>
        )}
      </div>
    </div>
  );
}
