"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import api from "@/api/api";
import { useAuthStore } from "@/store/slices/auth.slice";

function MagicLinkInner() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const setAuth = useAuthStore((s) => s.setAuth);
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Đang xác thực liên kết đăng nhập...");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Thiếu mã đăng nhập (token).");
      return;
    }
    api
      .post("/auth/magic-link/verify", { token })
      .then((res) => {
        if (res.data?.user && res.data?.accessToken) {
          setAuth(res.data.user, res.data.accessToken);
          setStatus("success");
          setMessage("Đăng nhập thành công! Đang chuyển hướng...");
          setTimeout(() => router.push("/dashboard/courses"), 600);
        } else {
          setStatus("error");
          setMessage("Không thể xác thực liên kết đăng nhập.");
        }
      })
      .catch((err) => {
        setStatus("error");
        setMessage(
          err?.response?.data?.message ||
            "Liên kết đăng nhập không hợp lệ hoặc đã hết hạn.",
        );
      });
  }, [token, setAuth, router]);

  return (
    <div className="flex flex-col items-center justify-center text-center gap-4 py-10">
      {status === "loading" && <Loader2 className="h-10 w-10 animate-spin text-primary-main" />}
      {status === "success" && <CheckCircle2 className="h-10 w-10 text-emerald-600" />}
      {status === "error" && <XCircle className="h-10 w-10 text-red-500" />}
      <h1 className="text-xl font-bold text-slate-900">Magic Link Sign-In</h1>
      <p className="text-sm text-slate-600 max-w-sm">{message}</p>
      {status === "error" && (
        <Link
          href="/login"
          className="mt-2 inline-flex items-center justify-center rounded-xl bg-primary-main px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Quay lại trang đăng nhập
        </Link>
      )}
    </div>
  );
}

export default function MagicLinkPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary-main" />
        </div>
      }
    >
      <MagicLinkInner />
    </Suspense>
  );
}
