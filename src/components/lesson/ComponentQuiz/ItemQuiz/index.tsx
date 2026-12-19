import { ArrowRight } from "lucide-react";
import { useQuizStore } from "@/store/slices/lesson.slice";
import { useCreateAttemptsQuiz } from "@/hooks/queries/tracking/useTracking";
import { ArrowRotateLeft } from "iconsax-react";
import { useMemo } from "react";
import { useT } from "@/lib/i18n/dictionary";

interface ItemQuizProps {
  changeTab: (tab: string) => void;
  type?: "QUIZ" | "PRACTICE";
  data?: any; // Adjust type as needed
  dataTracking?: any;
  dataCourse?: any;
  setAttemptId?: any;
}

export default function ItemQuiz({
  changeTab,
  type,
  data,
  dataCourse,
  setAttemptId,
  dataTracking,
}: ItemQuizProps) {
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
          setAttemptId(data.id);
          setQuizStarted(true);
          changeTab("quizStep2");
        },
      });
    } else {
      setQuizStarted(true);
      changeTab("stepsExercise2");
    }
  };

  const sortedQuestions = useMemo(() => {
    if (!data?.questions) return [];
    return [...data.questions].sort((a, b) => a.order - b.order);
  }, [data?.questions]);

  const rawMax = sortedQuestions.reduce((sum, question) => sum + (question.point || 0), 0);
  const maxPossibleScore = rawMax > 0 ? rawMax : sortedQuestions.length > 0 ? 100 : 0;
  const durationMinutes = Math.max(
    1,
    Math.round((Number(data?.duration) || 600) / 60),
  );


  return (
    <div className="w-full p-6 bg-white rounded-2xl shadow-md border border-gray-100 flex-shrink-0">
      <div className="flex justify-between flex-shrink-0">
        <div>
          <div className="text-lg font-semibold">{data?.title}</div>
          <div className="text-sm font-normal text-secondary">
            {t.lesson.passingNote}{" "}
            {data?.passingScore ?? 70}
            {t.lesson.passingSuffix}
          </div>
          <div className="flex items-center gap-8 mt-4">
            <div>
              <div className="text-sm font-semibold text-gray-700">
                {t.lesson.maxScore}
              </div>
              <div className="text-sm font-normal text-gray-500">
                {type === "PRACTICE" ? 100 : maxPossibleScore} {t.lesson.points}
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
          className="bg-primary-main cursor-pointer px-4 py-2 h-max gap-1 flex-shrink-0 flex rounded-xl text-white text-sm font-semibold"
        >
          {dataTracking?.totalAttempt > 0 ? t.lesson.retry : t.lesson.start}
          {dataTracking?.totalAttempt > 0 ? (
            <ArrowRotateLeft size="20" color="#fff" />
          ) : (
            <ArrowRight size="20" color="#fff" />
          )}
        </div>
      </div>
    </div>
  );
}
