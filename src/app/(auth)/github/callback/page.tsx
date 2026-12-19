"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import api from "@/api/api";
import { useAuthStore } from "@/store/slices/auth.slice";
import toast from "react-hot-toast";

function GithubCallbackInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const code = searchParams.get("code");
    if (!code) {
      setErrorMsg("Missing GitHub authorization code.");
      return;
    }

    const redirectUri = `${window.location.origin}/github/callback`;
    api
      .post("/auth/login-github", { code, redirectUri })
      .then((res) => {
        const data = res.data;
        if (data?.user && data?.accessToken) {
          setAuth(data.user, data.accessToken);
          toast.success("Signed in with GitHub!");
          router.replace("/dashboard/courses");
        } else {
          setErrorMsg("Invalid login response from server.");
        }
      })
      .catch((err) => {
        setErrorMsg(
          err?.response?.data?.message || "GitHub sign-in failed. Please try again.",
        );
      });
  }, [searchParams, router, setAuth]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      {errorMsg ? (
        <>
          <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-600">
            {errorMsg}
          </div>
          <button
            type="button"
            onClick={() => router.replace("/login")}
            className="text-sm font-semibold text-primary-main hover:underline cursor-pointer"
          >
            Back to Sign In
          </button>
        </>
      ) : (
        <>
          <Loader2 className="h-8 w-8 animate-spin text-primary-main" />
          <p className="text-sm text-slate-600">Signing you in with GitHub...</p>
        </>
      )}
    </div>
  );
}

export default function GithubCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary-main" />
        </div>
      }
    >
      <GithubCallbackInner />
    </Suspense>
  );
}
