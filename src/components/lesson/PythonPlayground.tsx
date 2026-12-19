"use client";

import React, { useRef, useState } from "react";
import { Play, RotateCcw, Terminal, Loader2, ChevronDown, ChevronUp } from "lucide-react";

interface PythonPlaygroundProps {
  initialCode?: string;
  locale?: "vi" | "en";
}

declare global {
  interface Window {
    loadPyodide?: (options: { indexURL: string }) => Promise<any>;
  }
}

const DEFAULT_SNIPPET = `# Try running Python right in your browser!
scores = [85, 92, 78, 96, 88]
avg = sum(scores) / len(scores)
print(f"Average score: {avg:.2f}")
print("High performers:", [s for s in scores if s >= 88])`;

export function PythonPlayground({
  initialCode = DEFAULT_SNIPPET,
  locale = "vi",
}: PythonPlaygroundProps) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<string>("");
  const [isError, setIsError] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState<string>("");
  const pyodideRef = useRef<any>(null);

  const ensurePyodide = async () => {
    if (pyodideRef.current) return pyodideRef.current;
    setStatus(
      locale === "en"
        ? "Loading Python runtime (first run only)..."
        : "Đang tải Python WebAssembly (chỉ lần đầu)...",
    );

    if (!window.loadPyodide) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/pyodide.js";
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load Pyodide"));
        document.head.appendChild(script);
      });
    }

    pyodideRef.current = await window.loadPyodide!({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/",
    });
    setStatus("");
    return pyodideRef.current;
  };

  const handleRun = async () => {
    setIsRunning(true);
    setIsError(false);
    setOutput("");
    try {
      const pyodide = await ensurePyodide();
      let stdout = "";
      let stderr = "";
      pyodide.setStdout({ batched: (msg: string) => { stdout += msg + "\n"; } });
      pyodide.setStderr({ batched: (msg: string) => { stderr += msg + "\n"; } });
      await pyodide.runPythonAsync(code);
      if (stderr) {
        setIsError(true);
        setOutput(stderr.trim());
      } else {
        setOutput(
          stdout.trim() ||
            (locale === "en" ? "(Executed with no output)" : "(Đã chạy, không có đầu ra)"),
        );
      }
    } catch (err: any) {
      setIsError(true);
      setOutput(String(err?.message || err));
    } finally {
      setIsRunning(false);
      setStatus("");
    }
  };

  return (
    <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-5 py-3.5 flex items-center justify-between bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 text-sm font-semibold text-cyan-300">
          <Terminal size={18} />
          <span>
            {locale === "en"
              ? "Interactive Python Playground (In-Browser WebAssembly)"
              : "Thực hành chạy Python trực tiếp trên trình duyệt (Pyodide)"}
          </span>
        </div>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {open && (
        <div className="p-5 space-y-3">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={8}
            spellCheck={false}
            className="w-full rounded-xl bg-slate-900 border border-slate-700 p-4 font-mono text-sm text-cyan-100 focus:outline-none focus:border-cyan-400 resize-y"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRun}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-slate-950 cursor-pointer transition-colors"
            >
              {isRunning ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
              {locale === "en" ? "Run Code" : "Chạy code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setCode(initialCode);
                setOutput("");
                setIsError(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 px-3.5 py-2 text-sm font-medium text-slate-200 cursor-pointer transition-colors"
            >
              <RotateCcw size={15} />
              {locale === "en" ? "Reset" : "Đặt lại"}
            </button>
            {status && <span className="text-xs text-cyan-300">{status}</span>}
          </div>
          {(output || isError) && (
            <pre
              className={`rounded-xl p-4 text-xs font-mono whitespace-pre-wrap border ${
                isError
                  ? "bg-red-950/60 border-red-800 text-red-200"
                  : "bg-slate-900 border-slate-800 text-emerald-300"
              }`}
            >
              {output}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
