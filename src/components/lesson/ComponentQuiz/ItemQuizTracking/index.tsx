import { ArrowRight } from "lucide-react";
import { useQuizStore } from "@/store/slices/lesson.slice";
import { useCreateAttemptsQuiz } from "@/hooks/queries/tracking/useTracking";
import { useT } from "@/lib/i18n/dictionary";

interface ItemQuizProps {
  changeTab: (tab: string) => void;
  type?: "QUIZ" | "PRACTICE";
  data?: any; // Adjust type as needed
  dataTracking?: any
  dataCourse?: any
  setAttemptId?: any
}

export default function ItemQuizTracking({ changeTab, type, data, dataCourse, setAttemptId, dataTracking }: ItemQuizProps) {
  const setQuizStarted = useQuizStore((state) => state.setQuizStarted);
  const { t } = useT();


  const createLessonQuiz = useCreateAttemptsQuiz(
    dataCourse?.id as string,
    data?.id || "",
  );

  const handleStartQuiz = () => {
    if (type !== "PRACTICE") {
      createLessonQuiz.mutate(undefined, {
        onSuccess: (data) => {
          setAttemptId(data.id)
          setQuizStarted(true);
          changeTab("quizStep2");
        }
      })
    } else {
      setQuizStarted(true);
      changeTab("stepsExercise2");
    }
  }

  const durationMinutes = Math.max(
    1,
    Math.round((Number(data?.duration) || 600) / 60),
  );
  const hasSubmission =
    dataTracking?.status && dataTracking.status !== "overview";

  return (
    <div className="w-full p-6 bg-white rounded-2xl shadow-md border border-gray-100 flex-shrink-0">
      <div className="flex flex-col sm:flex-row justify-between gap-4 flex-shrink-0">
        <div className="flex-1">
          <div className="text-lg font-semibold">{data?.title}</div>
          <div className="text-sm font-normal text-secondary mt-1">
            {t.lesson.passingNote} {data?.passingScore ?? 70}{t.lesson.passingSuffix}
          </div>
          {type === "PRACTICE" && data?.description && (
            <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 leading-relaxed">
              <div className="font-semibold text-slate-900 mb-1">
                {t.lesson.practicePromptTitle}
              </div>
              <p className="whitespace-pre-line">{data.description}</p>
              {data?.suggestion && (
                <p className="mt-2 text-xs text-slate-500">
                  <strong>{t.lesson.hint}:</strong>{" "}
                  {String(data.suggestion).replace(/^(Gợi ý|Hint)\s*:\s*/i, "")}
                </p>
              )}
            </div>
          )}
          <div className="flex items-center gap-8 mt-4">
            <div>
              <div className="text-sm font-semibold text-gray-700">
                {t.lesson.maxScore}
              </div>
              <div className="text-sm font-normal text-gray-500">
                {type === "PRACTICE" ? 100 : data?.maxScore ?? 100} {t.lesson.points}
              </div>
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-700">
                {t.lesson.duration}
              </div>
              <div className="text-sm font-normal text-gray-500">
                {durationMinutes} {t.lesson.minutes}
              </div>
            </div>
          </div>
        </div>
        <div
          onClick={() => {
            handleStartQuiz();
          }}
          role="presentation"
          className="bg-primary-main cursor-pointer px-4 py-2.5 h-max gap-1.5 flex-shrink-0 flex items-center rounded-xl text-white text-sm font-semibold self-start"
        >
          {hasSubmission ? t.lesson.viewRetry : t.lesson.startPractice}
          <ArrowRight size="18" color="#fff" />
        </div>
      </div>
    </div>
  );
}
