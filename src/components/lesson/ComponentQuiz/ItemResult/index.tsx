import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/dictionary";

interface ItemResultProps {
  status?: "overview" | "submit-active" | "submit-not-active";
  dataTracking?: {
    maxScore: number;
    maxScoreAttempt: number;
    totalAttempt: number;
    status: string;
  };
  changeTab: (tab: string) => void;
}

export default function ItemResult(props: ItemResultProps) {
  const { dataTracking } = props;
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

  const hasAttempts =
    typeof dataTracking?.totalAttempt === "number" &&
    dataTracking.totalAttempt > 0;
  const scoreDisplay =
    typeof dataTracking?.maxScoreAttempt === "number" &&
    typeof dataTracking?.maxScore === "number" &&
    hasAttempts
      ? `${dataTracking.maxScoreAttempt}/${dataTracking.maxScore}`
      : "--";

  return (
    <div className={renderClassName()}>
      <div className="flex justify-between">
        <div>
          <div className="text-lg font-semibold">{t.lessonExtra.yourScore}</div>
          <div className="text-sm font-normal text-secondary">
            {hasAttempts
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
