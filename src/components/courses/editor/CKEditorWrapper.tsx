"use client";

import React, { useRef, useState } from "react";
import {
  Bold,
  Code2,
  Eye,
  Heading2,
  Italic,
  Link2,
  List,
  PenLine,
  Quote,
} from "lucide-react";
import { RichContent } from "@/components/ui/rich-content";

interface CKEditorWrapperProps {
  value: string;
  onChange: (data: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

/**
 * Lightweight, zero-dependency HTML/Markdown editor replacing CKEditor 5
 * (eliminates ckeditor-duplicated-modules runtime errors in Next.js bundles).
 */
const CKEditorWrapper: React.FC<CKEditorWrapperProps> = ({
  value,
  onChange,
  placeholder = "Nhập nội dung...",
  disabled = false,
}) => {
  const [tab, setTab] = useState<"write" | "preview">("write");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const wrapSelection = (before: string, after: string, fallback: string) => {
    const el = textareaRef.current;
    const current = value || "";
    if (!el) {
      onChange(`${current}${before}${fallback}${after}`);
      return;
    }
    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const selected = current.slice(start, end) || fallback;
    const next =
      current.slice(0, start) + before + selected + after + current.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const tools = [
    {
      label: "Heading",
      icon: Heading2,
      action: () => wrapSelection("<h2>", "</h2>", "Tiêu đề"),
    },
    {
      label: "Bold",
      icon: Bold,
      action: () => wrapSelection("<strong>", "</strong>", "chữ đậm"),
    },
    {
      label: "Italic",
      icon: Italic,
      action: () => wrapSelection("<em>", "</em>", "chữ nghiêng"),
    },
    {
      label: "List",
      icon: List,
      action: () => wrapSelection("<ul>\n  <li>", "</li>\n</ul>", "Mục 1"),
    },
    {
      label: "Quote",
      icon: Quote,
      action: () => wrapSelection("<blockquote>", "</blockquote>", "Trích dẫn"),
    },
    {
      label: "Code",
      icon: Code2,
      action: () =>
        wrapSelection(
          '<pre><code class="language-python">',
          "</code></pre>",
          'print("Hello AI Study Hub")',
        ),
    },
    {
      label: "Link",
      icon: Link2,
      action: () =>
        wrapSelection('<a href="https://example.com" target="_blank">', "</a>", "Liên kết"),
    },
  ];

  return (
    <div className="border border-gray-300 rounded-xl overflow-hidden bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-50 border-b border-gray-200">
        <div className="flex flex-wrap items-center gap-1">
          {tools.map(({ label, icon: Icon, action }) => (
            <button
              key={label}
              type="button"
              disabled={disabled || tab === "preview"}
              title={label}
              aria-label={label}
              onClick={action}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-sm disabled:opacity-40 cursor-pointer transition-colors"
            >
              <Icon size={16} />
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 bg-slate-200/70 p-0.5 rounded-lg text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab("write")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
              tab === "write"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <PenLine size={13} />
            Viết
          </button>
          <button
            type="button"
            onClick={() => setTab("preview")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
              tab === "preview"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Eye size={13} />
            Xem trước
          </button>
        </div>
      </div>

      {tab === "write" ? (
        <textarea
          ref={textareaRef}
          value={value || ""}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={10}
          className="w-full p-4 text-sm leading-relaxed text-slate-800 font-sans focus:outline-none resize-y min-h-[200px] disabled:bg-slate-50"
        />
      ) : (
        <div className="p-4 min-h-[200px] max-h-[500px] overflow-y-auto bg-white">
          {value?.trim() ? (
            <RichContent html={value} />
          ) : (
            <p className="text-sm text-slate-400 italic">Chưa có nội dung để xem trước.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default CKEditorWrapper;
