"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/text-area";
import React, { useCallback, useEffect, useRef, useState } from "react";
import type { CKEditor as CKEditorType, EditorErrorDetails } from "@ckeditor/ckeditor5-react";
import type { ClassicEditor as ClassicEditorType, EventInfo } from "ckeditor5";
import "./index.css";
import ThisCustomUploadAdapterPlugin from "@/components/courses/editor/UploadImageAdaptor";

interface CKEditorWrapperProps {
  value: string;
  onChange: (data: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

type CKEditorComponent = React.ComponentType<
  React.ComponentProps<typeof CKEditorType<ClassicEditorType>>
>;

const CKEditorWrapper: React.FC<CKEditorWrapperProps> = ({
  value,
  onChange,
  placeholder = "Nhập nội dung...",
  disabled,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const editorRef = useRef<ClassicEditorType | null>(null);
  const CKEditorRef = useRef<CKEditorComponent | null>(null);
  const ClassicEditorRef = useRef<typeof ClassicEditorType | null>(null);
  const pluginsRef = useRef<any[]>([]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadCKEditor = useCallback(async (isCancelled: () => boolean) => {
    try {
      const [ckeditorReact, ckeditor5] = await Promise.all([
        import("@ckeditor/ckeditor5-react"),
        import("ckeditor5"),
      ]);

      if (isCancelled()) return;

      CKEditorRef.current =
        ckeditorReact.CKEditor as unknown as CKEditorComponent;
      ClassicEditorRef.current = ckeditor5.ClassicEditor;
      pluginsRef.current = [
        ckeditor5.Essentials,
        ckeditor5.Paragraph,
        ckeditor5.Bold,
        ckeditor5.Italic,
        ckeditor5.Heading,
        ckeditor5.Link,
        ckeditor5.BlockQuote,
        ckeditor5.CodeBlock,
        ckeditor5.Image,
        ckeditor5.ImageToolbar,
        ckeditor5.ImageUpload,
        ckeditor5.ImageInsert,
        ckeditor5.List,
        ckeditor5.Undo,
      ];

      setIsLoaded(true);
      setError(null);
    } catch (err) {
      console.error("Failed to load CKEditor:", err);
      if (!isCancelled()) {
        setError("Không thể tải trình soạn thảo");
      }
    }
  }, []);

  useEffect(() => {
    if (!isClient) return;

    let isMounted = true;
    loadCKEditor(() => !isMounted);

    return () => {
      isMounted = false;
    };
  }, [isClient, loadCKEditor]);

  const handleRetry = () => {
    setError(null);
    setIsLoaded(false);
    loadCKEditor(() => false);
  };

  if (!isClient) {
    return (
      <div className="border border-gray-300 rounded-lg p-4 text-center">
        <p className="text-sm text-gray-600">Đang khởi tạo...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="border border-red-300 rounded p-4 bg-red-50">
        <p className="text-red-600 mb-2 text-sm">{error}</p>
        <div className="flex gap-2 justify-center mb-4">
          <Button variant="outline" size="sm" onClick={handleRetry}>
            Thử lại
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.location.reload()}
          >
            Tải lại trang
          </Button>
        </div>
        <div>
          <p className="text-xs mb-2 block text-gray-600">
            Sử dụng trình soạn thảo đơn giản:
          </p>
          <Textarea
            value={value}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              onChange(e.target.value)
            }
            rows={8}
            className="w-full"
            placeholder={placeholder}
          />
        </div>
      </div>
    );
  }

  if (!isLoaded || !CKEditorRef.current || !ClassicEditorRef.current) {
    return (
      <div className="border border-gray-300 rounded p-4 text-center">
        <p className="text-sm text-gray-600">Đang tải trình soạn thảo...</p>
        <p className="text-xs mt-2 text-gray-500">Vui lòng đợi...</p>
      </div>
    );
  }

  const CKEditor = CKEditorRef.current;
  const ClassicEditor = ClassicEditorRef.current;

  return (
    <div className="border border-gray-300 rounded">
      <CKEditor
        editor={ClassicEditor}
        data={value}
        disabled={disabled}
        config={{
          licenseKey: "GPL",
          plugins: pluginsRef.current,
          toolbar: {
            items: [
              "heading",
              "|",
              "insertImage",
              "codeBlock",
              "|",
              "bold",
              "italic",
              "link",
              "blockQuote",
              "undo",
              "redo",
            ],
            shouldNotGroupWhenFull: true,
          },
          link: {
            addTargetToExternalLinks: true,
          },
          codeBlock: {
            languages: [
              { language: "plaintext", label: "Plain text" },
              { language: "javascript", label: "JavaScript" },
              { language: "typescript", label: "TypeScript" },
              { language: "python", label: "Python" },
              { language: "java", label: "Java" },
              { language: "cpp", label: "C++" },
            ],
          },
          placeholder,
          extraPlugins: [ThisCustomUploadAdapterPlugin],
        }}
        onReady={(editor: ClassicEditorType) => {
          editorRef.current = editor;
        }}
        onChange={(_event: EventInfo, editor: ClassicEditorType) => {
          try {
            onChange(editor.getData());
          } catch (err) {
            console.error("Error getting editor data:", err);
          }
        }}
        onError={(err: Error, details: EditorErrorDetails) => {
          console.error("CKEditor error:", err, details.phase);
          if (details.phase === "initialization") {
            setError("Có lỗi xảy ra với trình soạn thảo");
          }
        }}
      />
    </div>
  );
};

export default CKEditorWrapper;
