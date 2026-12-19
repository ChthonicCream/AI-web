import React from "react";
import Link from "next/link";
import { Award, CheckCircle2, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const apiBase = (
    process.env.NEXT_PUBLIC_API_URL || "https://api.ai-hub.ap.vn"
  ).replace(/\/$/, "");

  let cert: {
    valid: boolean;
    code: string;
    learnerName: string;
    courseTitle: string;
    courseSlug?: string;
    issuedAt: string;
  } | null = null;

  try {
    const res = await fetch(
      `${apiBase}/certificates/verify/${encodeURIComponent(code)}`,
      { cache: "no-store" },
    );
    if (res.ok) {
      cert = await res.json();
    }
  } catch {
    cert = null;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16">
      <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-8 md:p-10 text-center">
        {cert?.valid ? (
          <>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={36} />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 border border-cyan-200 px-3 py-1 text-xs font-bold text-cyan-800 mb-3">
              <Award size={14} />
              AI STUDY HUB · VERIFIED CREDENTIAL
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
              {cert.learnerName}
            </h1>
            <p className="text-slate-600 text-sm mb-6">
              has successfully completed
            </p>
            <div className="rounded-2xl bg-slate-900 text-white p-6 mb-6">
              <p className="text-lg md:text-xl font-bold">{cert.courseTitle}</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300">
                <span>Code: <strong className="text-cyan-300">{cert.code}</strong></span>
                <span>
                  Issued:{" "}
                  <strong>
                    {new Date(cert.issuedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </strong>
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {cert.courseSlug && (
                <Link
                  href={`/course/${cert.courseSlug}`}
                  className="rounded-xl bg-primary-main px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
                >
                  View Course
                </Link>
              )}
              <Link
                href="/"
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                AI Study Hub Home
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
              <XCircle size={36} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              Certificate Not Found
            </h1>
            <p className="text-sm text-slate-600 mb-6">
              No verified AI Study Hub certificate matched code{" "}
              <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-800">
                {code}
              </code>
              .
            </p>
            <Link
              href="/course"
              className="inline-flex items-center justify-center rounded-xl bg-primary-main px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Browse Courses
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
