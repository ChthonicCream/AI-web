import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/dictionary";

interface CodeSubmission {
  submittedAt: string;
  isPassed: boolean;
  codeSnippet: string;
  language: "PYTHON" | "JAVASCRIPT" | "JAVA" | "C++" | string;
  submissionDetail: string | null;
  submissionResult: string | null;
  runtimeMs: number | null;
}

interface FileSubmission {
  submittedAt: string;
  isPassed: boolean;
  fileUrl: string;
  fileName: string;
  score: number | null;
  comment: string | null;
}

interface WritingSubmission {
  submittedAt: string;
  isPassed: boolean;
  content: string;
  score: number | null;
  comment: string | null;
}

interface LessonSubmission {
  lessonId: string;
  submissionType: "CODE" | "FILE" | "WRITING";
  code: CodeSubmission[];
  file: FileSubmission;
  writing: WritingSubmission;
  status?: "overview" | "submit-active" | "submit-not-active";
}

interface ItemResultProps {
  status?: "overview" | "submit-active" | "submit-not-active";
  dataTracking?: LessonSubmission;
  dataLesson: any;
  changeTab: (tab: string) => void;
}

export default function ItemResultTracking(props: ItemResultProps) {
  const { dataTracking, dataLesson } = props;
  const { t } = useT();
  const [status, setStatus] = useState<string>("overview");

  useEffect(() => {
    if (dataTracking?.status) {
      setStatus(dataTracking.status);
    }
  }, [dataTracking]);

  const renderClassName = () => {
    switch (status) {
      case "overview":
        return "w-full p-6 bg-white rounded-2xl border border-dashed border-gray-100 mt-4 shadow";
      case "submit-active":
        return "w-full p-6 bg-[#4CAF5014] rounded-2xl border border-dashed border-success mt-4 shadow";
      case "submit-not-active":
        return "w-full p-6 bg-[#F4433614] rounded-2xl border border-dashed border-error-main mt-4 shadow";
      default:
        return "w-full p-6 bg-white rounded-2xl border border-dashed border-gray-100 mt-4 shadow";
    }
  };

  const rawScore =
    dataLesson?.practiceType === "upload_file"
      ? dataTracking?.file?.score
      : dataTracking?.writing?.score;
  const scoreDisplay = typeof rawScore === "number" ? rawScore : "--";

  return (
    <div className={renderClassName()}>
      <div className="flex justify-between">
        <div>
          <div className="text-lg font-semibold">{t.lessonExtra.yourScore}</div>
          <div className="text-sm font-normal text-secondary">
            {status !== "overview"
              ? t.lessonExtra.highestScoreNote
              : t.lessonExtra.notSubmitted}
          </div>
          <div className="flex items-center gap-8 mt-4">
            <div
              className={`text-3xl font-bold ${status === "submit-active" ? "text-success" : ""} ${status === "submit-not-active" ? "text-error-main" : ""}`}
            >
              {scoreDisplay}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
