import { useQuizStore } from "@/store/slices/lesson.slice";
import { useEffect } from "react";
import { RichContent } from "@/components/ui/rich-content";

interface IDocumentLessonProps {
  data: any;
}

export default function DocumentLesson({ data }: IDocumentLessonProps) {
  const setQuizStarted = useQuizStore((state) => state.setQuizStarted);

  useEffect(() => {
    setQuizStarted(false);
  }, [setQuizStarted]);

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
        <h1 className="text-2xl md:text-3xl font-bold text-[#212B36] mb-6 pb-4 border-b border-gray-100">
          {data?.title}
        </h1>
        {data?.htmlContent ? (
          <RichContent html={data.htmlContent} />
        ) : (
          <p className="text-gray-500 text-sm">
            Bài học này chưa có nội dung văn bản.
          </p>
        )}
      </div>
    </div>
  );
}
