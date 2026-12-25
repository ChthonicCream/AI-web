import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React, { useEffect, useMemo, useRef, useState } from "react";
import IconDownload from "../../../../public/icons/lessson/IconDownload";
import IconUpload from "../../../../public/icons/lessson/IconUpload";
import IconNoti from "../../../../public/icons/lessson/IconNoti";
import CKEditorWrapper from "@/components/courses/editor/CKEditorWrapper";
import {
  useSubmitPracticeFile,
  useSubmitPracticeWriting,
} from "@/hooks/queries/tracking/useTracking";
import { useUploadFile } from "@/hooks/queries/course/useUploadFile";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { CloseCircle, TickCircle } from "iconsax-react";
import { RotateCcw, Sparkles } from "lucide-react";
import { useT } from "@/lib/i18n/dictionary";
import api from "@/api/api";

// Interface for tracking data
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

interface ExerciseTrackingData {
  lessonId: string;
  submissionType: "upload_file" | "writing" | "code";
  status?: "overview" | "submit-active" | "submit-not-active";
  code: any[];
  file?: FileSubmission;
  writing?: WritingSubmission;
}

export interface IStepsExercise2Props {
  changeTab: (tab: string) => void;
  dataCourse: any;
  dataLesson: any;
  dataTracking: ExerciseTrackingData | null;
}

export default function StepsExercise2({
  dataLesson,
  dataCourse,
  changeTab,
  dataTracking,
}: IStepsExercise2Props) {
  const { t, locale } = useT();
  const [fileData, setFileData] = useState<{
    fileUrl: string;
    fileName: string;
  } | null>(null);
  const [writingContent, setWritingContent] = useState<string>("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isAiGrading, setIsAiGrading] = useState(false);
  const [aiResult, setAiResult] = useState<{
    score: number;
    feedback: string;
    gradedBy?: string;
    isPassed?: boolean;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Determine if we're in history mode
  const isHistoryMode = useMemo(() => {
    if (!dataTracking) return false;

    if (dataLesson?.practiceType === "upload_file") {
      return !!(dataTracking.file && dataTracking.file.submittedAt);
    } else {
      return !!(dataTracking.writing && dataTracking.writing.submittedAt);
    }
  }, [dataTracking, dataLesson?.practiceType]);

  const currentSubmission = useMemo(() => {
    if (!isHistoryMode || !dataTracking) return null;

    return dataLesson?.practiceType === "upload_file"
      ? dataTracking.file
      : dataTracking.writing;
  }, [isHistoryMode, dataTracking, dataLesson?.practiceType]);

  const isReadOnly = isHistoryMode && !isRetrying;

  // Load history data when in history mode
  useEffect(() => {
    if (isHistoryMode && currentSubmission) {
      if (dataLesson?.practiceType === "upload_file" && dataTracking?.file) {
        // Load file submission history
        setFileData({
          fileUrl: dataTracking.file.fileUrl,
          fileName: dataTracking.file.fileName,
        });
        // Create a mock file object for display
        setUploadedFile({
          name: dataTracking.file.fileName,
          size: 0, // We don't have size info from history
        } as File);
      } else if (
        dataLesson?.practiceType !== "upload_file" &&
        dataTracking?.writing
      ) {
        // Load writing submission history
        setWritingContent(dataTracking.writing.content);
      }
    }
  }, [
    isHistoryMode,
    currentSubmission,
    dataTracking,
    dataLesson?.practiceType,
  ]);

  const submitPracticeWriting = useSubmitPracticeWriting(
    dataCourse?.id as string,
    dataLesson?.id as string,
  );
  const submitPracticeFile = useSubmitPracticeFile(
    dataCourse?.id as string,
    dataLesson?.id as string,
  );
  const { uploadFile } = useUploadFile();
  const queryClient = useQueryClient();

  const handleUploadFile = (file: File) => {
    if (!file || isReadOnly) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    uploadFile.mutate(formData, {
      onSuccess: (response) => {
        setFileData({
          fileUrl: response.url,
          fileName: file.name,
        });
        setUploadedFile(file);
        setIsUploading(false);
      },
      onError: (error) => {
        console.error("Error uploading file:", error);
        setIsUploading(false);
        toast.error("Lỗi khi upload file!");
      },
    });
  };

  const handleFileInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (isReadOnly) return;

    const file = event.target.files?.[0];
    if (file) {
      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Kích thước file không được vượt quá 10MB!");
        return;
      }

      // Validate file type
      const allowedTypes = [".pdf", ".zip", ".rar"];
      const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
      if (!allowedTypes.includes(fileExtension)) {
        toast.error("Chỉ hỗ trợ file PDF, ZIP, RAR!");
        return;
      }

      handleUploadFile(file);
    }
  };

  const handleRemoveFile = () => {
    if (isReadOnly) return;

    setFileData(null);
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRetry = () => {
    setIsRetrying(true);
    setAiResult(null);
    if (dataLesson?.practiceType === "upload_file") {
      setFileData(null);
      setUploadedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleMarkWithAi = async () => {
    const answerText = writingContent.trim() || dataTracking?.writing?.content || "";
    if (!answerText) {
      toast.error(
        locale === "en"
          ? "Please enter an answer before grading with AI."
          : "Vui lòng nhập nội dung trước khi chấm bằng AI.",
      );
      return;
    }
    setIsAiGrading(true);
    try {
      const res = await api.post(
        `/courses/${dataCourse?.id}/lessons/practice-submissions/${dataLesson?.id}/writing/ai-grade`,
        { content: answerText, locale },
      );
      if (res.data?.ok) {
        setAiResult({
          score: res.data.score,
          feedback: res.data.feedback,
          gradedBy: res.data.gradedBy,
          isPassed: res.data.isPassed,
        });
        toast.success(
          locale === "en"
            ? `AI graded: ${res.data.score}/100`
            : `AI đã chấm: ${res.data.score}/100`,
        );
        queryClient.invalidateQueries({
          queryKey: ["PracticeTracking", dataCourse?.id, dataLesson?.id],
        });
      }
    } catch {
      toast.error(
        locale === "en"
          ? "Could not grade with AI right now."
          : "Không thể chấm bằng AI lúc này.",
      );
    } finally {
      setIsAiGrading(false);
    }
  };

  const handleSubmit = () => {
    if (isReadOnly) return;

    if (dataLesson?.practiceType === "upload_file") {
      // Submit file practice
      if (!fileData) {
        toast.error("Vui lòng chọn file để nộp bài!");
        return;
      }

      submitPracticeFile.mutate(fileData, {
        onSuccess: () => {
          // Reset form
          setFileData(null);
          setUploadedFile(null);
          setIsRetrying(false);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
          queryClient.invalidateQueries({
            queryKey: ["PracticeTracking", dataCourse?.id, dataLesson?.id],
          });
          changeTab("stepsExercise1");
        },
        onError: (error: any) => {
          console.error("Error submitting file practice:", error);
          toast.error("Lỗi khi nộp bài!");
        },
      });
    } else {
      // Submit writing practice
      if (!writingContent.trim()) {
        toast.error("Vui lòng nhập nội dung bài viết!");
        return;
      }

      submitPracticeWriting.mutate(
        { content: writingContent, locale } as any,
        {
          onSuccess: (res: any) => {
            setIsRetrying(false);
            if (typeof res?.score === "number" && res?.feedback) {
              setAiResult({
                score: res.score,
                feedback: res.feedback,
                gradedBy: res.gradedBy,
                isPassed: res.isPassed,
              });
            }
            queryClient.invalidateQueries({
              queryKey: ["PracticeTracking", dataCourse?.id, dataLesson?.id],
            });
            toast.success(
              locale === "en"
                ? `Submitted & graded by AI: ${res?.score ?? "--"}/100`
                : `Đã nộp & chấm bằng AI: ${res?.score ?? "--"}/100`,
            );
          },
          onError: (error: any) => {
            console.error("Error submitting writing practice:", error);
            toast.error("Lỗi khi nộp bài!");
          },
        },
      );
    }
  };

  const renderContentTab = (value: string) => {
    switch (value) {
      case "content":
        return (
          <div className="w-full">
            <div>
              <div className="font-semibold mb-2">{dataLesson?.title}</div>
              <p className="text-gray-700">{dataLesson?.description}</p>
            </div>
          </div>
        );
      case "download":
        return (
          <div>
            {dataLesson?.attachmentUrl ? (
              <a
                href={dataLesson.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 mb-2 text-[#1D7BF5] hover:underline"
              >
                <IconDownload />
                <span>{t.lessonExtra.downloadFile}</span>
              </a>
            ) : (
              <p className="text-sm text-gray-500">{t.lessonExtra.noDownloads}</p>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  // Score styling
  const scoreColor = currentSubmission?.isPassed ? "green" : "red";
  const scoreBg = scoreColor === "green" ? "bg-green-50" : "bg-red-50";
  const scoreText = scoreColor === "green" ? "text-green-600" : "text-red-600";
  const scoreBorder =
    scoreColor === "green" ? "border-green-200" : "border-red-200";

  return (
    <div className="flex flex-col items-center py-10 overflow-hidden">
      <div className="w-full max-w-2xl">
        {/* Header info */}
        <div className="text-xl font-bold">{dataLesson?.title}</div>
        <div className="flex gap-3">
          <div className="text-sm text-[#637381]">
            {t.lesson.passingNote} {dataLesson?.passingScore ?? 70}{t.lesson.passingSuffix}
          </div>
        </div>

        {/* Results - Show when in history mode */}
        {isHistoryMode && currentSubmission && (
          <div
            className={`flex items-center justify-between px-6 py-4 mt-6 mb-4 rounded-xl border ${scoreBorder} ${scoreBg} shadow-sm`}
          >
            <div>
              <div className={`font-semibold text-lg`}>
                {locale === "en" ? "Previous Score" : "Điểm lịch sử"}:{" "}
                <span className={`font-bold text-2xl ${scoreText}`}>
                  {currentSubmission.score ?? "--"}/100
                </span>
                <span className={`text-sm ml-2 ${scoreText}`}>
                  (
                  {typeof currentSubmission.score === "number"
                    ? `${currentSubmission.score}%`
                    : locale === "en"
                      ? "Pending"
                      : "Chưa chấm"}
                  )
                </span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {t.lessonExtra.submittedAt}:{" "}
                {new Date(currentSubmission.submittedAt).toLocaleString(
                  locale === "en" ? "en-US" : "vi-VN",
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {currentSubmission.isPassed ? (
                <TickCircle
                  size={36}
                  className="text-green-500"
                  variant="Bold"
                />
              ) : (
                <CloseCircle
                  size={36}
                  className="text-red-500"
                  variant="Bold"
                />
              )}
              <div className="text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-xl">
                {locale === "en" ? "Submission History" : "Xem lịch sử"}
              </div>
            </div>
          </div>
        )}

        <div className="p-4 md:p-6 bg-white border border-gray-200 rounded-2xl mt-10">
          <Tabs defaultValue="content" className="w-full">
            <TabsList className="mb-2">
              <TabsTrigger value="content">{t.lessonExtra.contentTab}</TabsTrigger>
              {dataLesson?.attachmentUrl && (
                <TabsTrigger value="download">{t.lessonExtra.downloadsTab}</TabsTrigger>
              )}
            </TabsList>
            <TabsContent
              value="content"
              className="mt-4 md:mt-6 text-sm md:text-base"
            >
              {renderContentTab("content")}
            </TabsContent>
            {dataLesson?.attachmentUrl && (
              <TabsContent
                value="download"
                className="mt-4 md:mt-6 text-sm md:text-base"
              >
                {renderContentTab("download")}
              </TabsContent>
            )}
          </Tabs>
        </div>

        <div className="mt-6 bg-white border border-gray-200 rounded-2xl">
          <div className="p-6 border-b border-b-gray-200 text-lg font-semibold">
            {isHistoryMode
              ? locale === "en"
                ? "Submitted Exercise"
                : "Bài tập đã nộp"
              : t.lessonExtra.submitExercise}
          </div>
          <div className="p-6">
            <div className="font-semibold text-sm">
              {isHistoryMode
                ? locale === "en"
                  ? "Submitted Answer"
                  : "Nội dung đã nộp"
                : t.lessonExtra.enterAnswer}
            </div>
            {dataLesson?.practiceType === "upload_file" ? (
              <>
                <div
                  className={`bg-[#919EAB14] border border-dashed border-[#919EAB52] p-10 rounded-xl mt-3 flex flex-col items-center transition-colors ${
                    isReadOnly
                      ? "cursor-default"
                      : "cursor-pointer hover:border-[#919EAB]"
                  }`}
                  onClick={
                    !isReadOnly
                      ? () => fileInputRef.current?.click()
                      : undefined
                  }
                >
                  {!uploadedFile ? (
                    <>
                      <IconUpload />
                      <div className="mt-6 font-semibold mb-2">
                        Thả hoặc chọn tệp tin
                      </div>
                      <span>
                        Thả tệp tin vào đây hoặc nhấp để{" "}
                        <span className="underline text-blue-600 cursor-pointer">
                          duyệt
                        </span>{" "}
                        từ máy tính
                      </span>
                    </>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className="text-sm text-gray-700 mb-2 font-medium">
                        📎 {uploadedFile.name}
                      </div>
                      {isHistoryMode && currentSubmission && (
                        <>
                          <div className="text-xs text-gray-500 mb-2">
                            Nộp lúc:{" "}
                            {new Date(
                              currentSubmission.submittedAt,
                            ).toLocaleString("vi-VN")}
                          </div>
                          <a
                            href={fileData?.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 underline text-sm"
                          >
                            Xem file
                          </a>
                        </>
                      )}
                      {!isReadOnly && (
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveFile();
                          }}
                        >
                          Xóa
                        </Button>
                      )}
                    </div>
                  )}
                  {!isReadOnly && (
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileInputChange}
                      accept=".pdf,.zip,.rar"
                      className="hidden"
                    />
                  )}
                </div>
                <span className="flex items-center gap-2 text-[#637381] mt-3">
                  <IconNoti />
                  <span className="font-semibold text-primary">
                    Kích thước:
                  </span>
                  10 MB,{" "}
                  <span className="font-semibold text-primary">
                    Hỗ trợ tệp:
                  </span>{" "}
                  PDF, ZIP, RAR
                </span>
              </>
            ) : (
              <div className="mt-6">
                <CKEditorWrapper
                  placeholder={
                    isHistoryMode
                      ? locale === "en"
                        ? "Submitted answer..."
                        : "Nội dung đã nộp..."
                      : t.lessonExtra.writePlaceholder
                  }
                  value={writingContent}
                  onChange={(data: string) => {
                    if (isReadOnly) {
                      return;
                    } else {
                      setWritingContent(data);
                    }
                  }}
                  disabled={isReadOnly}
                />
                {isHistoryMode && currentSubmission && (
                  <div className="text-xs text-gray-500 mt-2">
                    {t.lessonExtra.submittedAt}:{" "}
                    {new Date(currentSubmission.submittedAt).toLocaleString(
                      locale === "en" ? "en-US" : "vi-VN",
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Show AI / instructor feedback if available */}
            {(aiResult?.feedback || (isHistoryMode && currentSubmission?.comment)) && (
              <div className="mt-4 p-4 bg-cyan-50 border border-cyan-200 rounded-lg">
                <div className="text-sm font-semibold text-cyan-900 mb-1.5 flex items-center gap-1.5">
                  <Sparkles size={15} className="text-primary-main" />
                  {locale === "en"
                    ? "AI Evaluation & Feedback"
                    : "Nhận xét & chấm điểm AI"}
                  {typeof aiResult?.score === "number" && (
                    <span className="ml-auto rounded-full bg-white border border-cyan-200 px-2.5 py-0.5 text-xs font-bold text-primary-main">
                      {aiResult.score}/100
                    </span>
                  )}
                </div>
                <div className="text-sm text-cyan-950 whitespace-pre-line">
                  {aiResult?.feedback || currentSubmission?.comment}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 mt-10">
          {dataLesson?.practiceType !== "upload_file" && (
            <Button
              type="button"
              variant="outline"
              onClick={handleMarkWithAi}
              disabled={isAiGrading || (!writingContent.trim() && !dataTracking?.writing?.content)}
              className="flex items-center gap-2 px-5 py-3 rounded-lg border-cyan-200 bg-cyan-50 text-cyan-900 font-semibold hover:bg-cyan-100 cursor-pointer"
            >
              <Sparkles size={16} />
              {isAiGrading
                ? locale === "en"
                  ? "Grading..."
                  : "Đang chấm..."
                : locale === "en"
                  ? "Mark with AI"
                  : "Chấm bằng AI"}
            </Button>
          )}
          {isReadOnly ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={handleRetry}
                className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold cursor-pointer"
              >
                <RotateCcw size={16} />
                {locale === "en" ? "Retry" : "Làm lại"}
              </Button>
              <Button
                onClick={() => changeTab("stepsExercise1")}
                className="flex items-center gap-2 px-8 py-3 rounded-lg bg-gray-900 text-white font-semibold shadow hover:bg-gray-800 transition cursor-pointer"
              >
                {t.lessonExtra.backBtn}
              </Button>
            </>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={
                isUploading ||
                submitPracticeFile.isPending ||
                submitPracticeWriting.isPending ||
                (dataLesson?.practiceType === "upload_file" && !fileData) ||
                (dataLesson?.practiceType !== "upload_file" &&
                  !writingContent.trim())
              }
              className="flex items-center gap-2 px-8 py-3 rounded-lg bg-gray-900 text-white font-semibold shadow hover:bg-gray-800 transition disabled:opacity-60 cursor-pointer"
            >
              {isUploading ||
              submitPracticeFile.isPending ||
              submitPracticeWriting.isPending
                ? t.lessonExtra.submitting
                : t.lessonExtra.submitBtn}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
