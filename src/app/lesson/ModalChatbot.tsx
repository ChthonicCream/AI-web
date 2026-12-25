"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Send2 } from "iconsax-react";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import "katex/dist/katex.min.css";
import api from "@/api/api";
import { useT } from "@/lib/i18n/dictionary";
import { BookOpen, RotateCcw, Sparkles } from "lucide-react";

const RETAIN_RECENT_MESSAGES = 10;

const remarkPlugins = [remarkMath, remarkGfm];
const rehypePlugins = [[rehypeKatex, { strict: false }]] as any;

interface Citation {
  lessonId: string;
  title: string;
  moduleTitle: string;
  snippet: string;
}

interface TutorMessage {
  text: string;
  isMe: boolean;
  citations?: Citation[];
  mode?: string;
}

export default function AIHelperModal({
  open,
  setOpen,
  courseId,
  courseTitle,
  lessonId,
  lessonTitle,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  courseId?: string;
  courseTitle?: string;
  lessonId?: string;
  lessonTitle?: string;
}) {
  const { locale } = useT();
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [listMessage, setListMessage] = useState<TutorMessage[]>([]);
  const [compactedSummary, setCompactedSummary] = useState("");
  const messageContainerRef = useRef<HTMLDivElement>(null);
  const storageKey = courseId ? `aish_tutor_ctx_${courseId}` : "";

  useEffect(() => {
    if (!storageKey || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.messages)) {
          setListMessage(parsed.messages.slice(-RETAIN_RECENT_MESSAGES));
        }
        if (typeof parsed?.summary === "string") {
          setCompactedSummary(parsed.summary);
        }
      } else {
        setListMessage([]);
        setCompactedSummary("");
      }
    } catch {
      // Ignore corrupt local storage
    }
  }, [storageKey]);

  useEffect(() => {
    if (!storageKey || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          messages: listMessage.slice(-RETAIN_RECENT_MESSAGES),
          summary: compactedSummary,
        }),
      );
    } catch {
      // Ignore quota errors
    }
  }, [storageKey, listMessage, compactedSummary]);

  const handleResetChat = () => {
    setListMessage([]);
    setCompactedSummary("");
    if (storageKey && typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {}
    }
  };

  useEffect(() => {
    if (messageContainerRef.current) {
      messageContainerRef.current.scrollTo({
        top: messageContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [listMessage]);

  const quickPrompts =
    locale === "en"
      ? [
          "Summarize this lesson",
          "Explain the key concepts simply",
          "Give a practical example",
        ]
      : [
          "Tóm tắt bài học này",
          "Giải thích các khái niệm chính",
          "Cho ví dụ thực tế dễ hiểu",
        ];

  async function handleAsk(preset?: string, forceCompact = false) {
    const text = (preset ?? value).trim();
    if ((!text && !forceCompact) || loading) return;
    if (!preset && !forceCompact) setValue("");

    const priorHistory = listMessage
      .filter((m) => m.mode !== "compaction")
      .map((m) => ({
        role: (m.isMe ? "user" : "assistant") as "user" | "assistant",
        text: m.text,
      }));

    if (!forceCompact && text) {
      setListMessage((prev) => [...prev, { text, isMe: true }]);
    }
    setLoading(true);
    try {
      if (!courseId) {
        setListMessage((prev) => [
          ...prev,
          {
            text:
              locale === "en"
                ? "Please open a course lesson to ask grounded questions."
                : "Vui lòng mở một bài học để hỏi trợ lý theo nội dung khóa học.",
            isMe: false,
          },
        ]);
        return;
      }
      const res = await api.post(`/courses/${courseId}/tutor`, {
        question: forceCompact ? "/compact" : text,
        lessonId,
        locale,
        history: priorHistory,
        summary: compactedSummary,
        forceCompact,
      });
      if (typeof res.data?.summary === "string") {
        setCompactedSummary(res.data.summary);
      }
      setListMessage((prev) => {
        const base =
          res.data?.compacted && prev.length > RETAIN_RECENT_MESSAGES
            ? prev.slice(-RETAIN_RECENT_MESSAGES)
            : prev;
        return [
          ...base,
          {
            text: res.data?.answer || "No answer returned.",
            isMe: false,
            citations: res.data?.citations || [],
            mode: res.data?.mode,
          },
        ];
      });
    } catch {
      setListMessage((prev) => [
        ...prev,
        {
          text:
            locale === "en"
              ? "Could not reach the AI Study Tutor right now. Please sign in and try again."
              : "Không thể kết nối Trợ lý học tập AI lúc này. Vui lòng đăng nhập và thử lại.",
          isMe: false,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="p-0 gap-0 rounded-2xl overflow-hidden max-w-2xl">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <DialogTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles size={18} className="text-primary-main shrink-0" />
              {locale === "en"
                ? "AI Study Tutor (Curriculum-Grounded)"
                : "Trợ lý AI Học tập (Trích dẫn bài giảng)"}
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs text-slate-600">
              {courseTitle || "AI Study Hub"}
              {lessonTitle ? ` · ${lessonTitle}` : ""}
            </DialogDescription>
          </div>
          <div className="flex items-center gap-2 shrink-0 pr-6">
            <span className="inline-flex items-center rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-800 whitespace-nowrap">
              {locale === "en" ? "Auto-compact" : "Tự nén"} ·{" "}
              {Math.min(listMessage.length, RETAIN_RECENT_MESSAGES)}/
              {RETAIN_RECENT_MESSAGES}{" "}
              {locale === "en" ? "recent" : "gần nhất"}
              {compactedSummary ? " · ✓" : ""}
            </span>
            {listMessage.length > 0 && (
              <button
                type="button"
                disabled={loading}
                onClick={handleResetChat}
                title={locale === "en" ? "Reset conversation" : "Xóa hội thoại"}
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw size={13} />
              </button>
            )}
          </div>
        </div>

        <div
          ref={messageContainerRef}
          className="px-5 py-4 space-y-3 h-[45vh] lg:h-[55vh] overflow-y-auto bg-white"
        >
          {listMessage.length === 0 && (
            <div className="space-y-3 py-4">
              <p className="text-sm text-slate-600">
                {locale === "en"
                  ? "Ask anything about this course. Answers are grounded in the actual lesson curriculum with citations."
                  : "Hãy hỏi bất kỳ điều gì về khóa học này. Câu trả lời được trích dẫn trực tiếp từ nội dung bài giảng."}
              </p>
              <div className="flex flex-wrap gap-2">
                {quickPrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleAsk(p)}
                    className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-800 hover:bg-cyan-100 cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {listMessage.map((item, index) => (
            <div
              key={index}
              className={`${item.isMe ? "justify-end" : "justify-start"} flex`}
            >
              <div
                className={`${
                  item.isMe
                    ? "bg-primary-main text-white"
                    : "bg-slate-100 text-slate-900"
                } max-w-[85%] p-3.5 rounded-2xl text-sm break-words`}
              >
                {item.isMe ? (
                  <span>{item.text}</span>
                ) : (
                  <div className="space-y-2 prose prose-sm max-w-none">
                    <ReactMarkdown
                      remarkPlugins={remarkPlugins}
                      rehypePlugins={rehypePlugins}
                    >
                      {item.text}
                    </ReactMarkdown>
                    {item.citations && item.citations.length > 0 && (
                      <div className="pt-2 mt-2 border-t border-slate-200 flex flex-wrap gap-1.5">
                        {item.citations.map((c, ci) => (
                          <span
                            key={c.lessonId}
                            className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            <BookOpen size={11} className="text-primary-main" />
                            [{ci + 1}] {c.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 pb-5 pt-2 border-t border-slate-100 bg-white">
          <div className="relative">
            <Textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={
                locale === "en"
                  ? "Ask a question about this lesson..."
                  : "Đặt câu hỏi về bài học này..."
              }
              className="h-[88px] rounded-xl pr-16 resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleAsk();
                }
              }}
            />
            <Button
              type="button"
              size="icon"
              disabled={loading}
              className="absolute right-3 bottom-3 h-9 w-9 rounded-xl cursor-pointer"
              onClick={() => handleAsk()}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <Send2 color="white" size={18} />
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
