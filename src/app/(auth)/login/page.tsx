"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLogin, useLoginGoogleMain } from "@/hooks/queries/auth/useLogin";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Eye, EyeOff, Github, Mail, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useGoogleLogin } from "@react-oauth/google";
import Link from "next/link";
import api from "@/api/api";
import { useAuthStore } from "@/store/slices/auth.slice";
import { useT } from "@/lib/i18n/dictionary";
import toast from "react-hot-toast";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email không được để trống")
    .email("Email không hợp lệ"),
  password: z
    .string()
    .min(1, "Mật khẩu không được để trống")
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});

type LoginFormData = z.infer<typeof loginSchema>;

const inputClassName =
  "h-[54px] w-full rounded-[10px] border border-[rgba(145,158,171,0.32)] px-3.5 text-base leading-6 placeholder:text-text-disabled focus-visible:border-primary-main focus-visible:ring-primary-main/20";

function LoginPage() {
  const { t, locale } = useT();
  const { mutate: login, isPending, error } = useLogin();
  const {
    mutate: loginGoogle,
    isPending: isPendingGoogle,
    error: errorGoogle,
  } = useLoginGoogleMain();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [authTab, setAuthTab] = useState<"password" | "otp">("password");
  const [showPassword, setShowPassword] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpMsg, setOtpMsg] = useState("");
  const [otpErr, setOtpErr] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [githubConfig, setGithubConfig] = useState<{ enabled: boolean; clientId: string }>({
    enabled: false,
    clientId: "",
  });
  const router = useRouter();

  useEffect(() => {
    api
      .get("/auth/github/config")
      .then((res) => {
        if (res.data?.enabled && res.data?.clientId) {
          setGithubConfig({ enabled: true, clientId: res.data.clientId });
        }
      })
      .catch(() => {
        // GitHub OAuth optional
      });
  }, []);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: LoginFormData) => {
    login(
      {
        ...data,
        ...(turnstileToken ? { turnstileToken } : {}),
      } as any,
      {
        onError: () => setTurnstileReset((n) => n + 1),
      },
    );
  };

  const handleDemoStudent = () => {
    login(
      {
        email: "student@ai-hub.ap.vn",
        password: "Student123!",
        ...(turnstileToken ? { turnstileToken } : {}),
      } as any,
      {
        onError: () => setTurnstileReset((n) => n + 1),
      },
    );
  };

  const handleRequestOtp = async () => {
    setOtpErr("");
    setOtpMsg("");
    if (!otpEmail.trim()) {
      setOtpErr(locale === "en" ? "Please enter your email." : "Vui lòng nhập email.");
      return;
    }
    setOtpBusy(true);
    try {
      const res = await api.post("/auth/otp/request", {
        email: otpEmail.trim(),
        ...(turnstileToken ? { turnstileToken } : {}),
      });
      setOtpMsg(res.data?.message || "");
      if (res.data?.emailSent) {
        setOtpRequested(true);
      } else {
        setOtpErr(
          locale === "en"
            ? "Email delivery is not configured yet on the server. Use Password, Google, or Demo Student."
            : "Server chưa cấu hình gửi email OTP (RESEND_API_KEY). Vui lòng dùng Mật khẩu, Google hoặc Demo.",
        );
      }
    } catch (err: any) {
      setOtpErr(err?.response?.data?.message || "Could not send OTP.");
      setTurnstileReset((n) => n + 1);
    } finally {
      setOtpBusy(false);
    }
  };

  const handleRequestMagicLink = async () => {
    setOtpErr("");
    setOtpMsg("");
    if (!otpEmail.trim()) {
      setOtpErr(locale === "en" ? "Please enter your email." : "Vui lòng nhập email.");
      return;
    }
    setOtpBusy(true);
    try {
      const res = await api.post("/auth/magic-link/request", {
        email: otpEmail.trim(),
        ...(turnstileToken ? { turnstileToken } : {}),
      });
      if (res.data?.emailSent) {
        setOtpMsg(
          locale === "en"
            ? "Magic sign-in link sent! Check your inbox."
            : "Đã gửi liên kết đăng nhập qua email!",
        );
      } else {
        setOtpErr(
          locale === "en"
            ? "Email delivery is not configured yet on the server."
            : "Server chưa cấu hình gửi email (RESEND_API_KEY).",
        );
      }
    } catch (err: any) {
      setOtpErr(err?.response?.data?.message || "Could not send magic link.");
      setTurnstileReset((n) => n + 1);
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpErr("");
    setOtpBusy(true);
    try {
      const res = await api.post("/auth/otp/verify", {
        email: otpEmail.trim(),
        code: otpCode.trim(),
      });
      if (res.data?.user && res.data?.accessToken) {
        setAuth(res.data.user, res.data.accessToken);
        toast.success(locale === "en" ? "Signed in!" : "Đăng nhập thành công!");
        router.push("/dashboard/courses");
      }
    } catch (err: any) {
      setOtpErr(err?.response?.data?.message || "Invalid or expired code.");
    } finally {
      setOtpBusy(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (response) => {
      loginGoogle({
        accessToken: response.access_token,
        idToken: "",
      });
    },
    onError: (error) => {
      console.error("Google login error:", error);
    },
    scope: "openid profile email",
    flow: "implicit",
  });

  const handleGithubLogin = () => {
    if (!githubConfig.enabled || !githubConfig.clientId) return;
    const redirectUri = `${window.location.origin}/github/callback`;
    const url = `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(
      githubConfig.clientId,
    )}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email`;
    window.location.href = url;
  };

  return (
    <div className="flex w-full flex-col items-center gap-7">
      <div className="flex w-full flex-col items-center gap-2 text-center">
        <h1 className="text-[32px] font-normal leading-[48px] text-text-primary">
          {t.auth.signInTitle}
        </h1>
        <p className="flex flex-wrap items-center justify-center gap-1 text-sm leading-[22px]">
          <span className="text-text-primary">{t.auth.noAccount}</span>
          <button
            type="button"
            onClick={() => router.push("/register")}
            className="cursor-pointer text-sm font-semibold leading-[22px] text-primary-main hover:underline"
          >
            {t.auth.signUp}
          </button>
        </p>
      </div>

      {/* Auth Method Toggle */}
      <div className="grid grid-cols-2 w-full bg-slate-100 p-1 rounded-xl">
        <button
          type="button"
          onClick={() => setAuthTab("password")}
          className={`py-2 text-sm font-semibold rounded-lg cursor-pointer transition-colors ${
            authTab === "password"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          {t.auth.tabPassword}
        </button>
        <button
          type="button"
          onClick={() => setAuthTab("otp")}
          className={`py-2 text-sm font-semibold rounded-lg cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5 ${
            authTab === "otp"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Mail size={15} />
          {t.auth.tabOtp}
        </button>
      </div>

      <div className="flex w-full flex-col gap-5">
        {authTab === "password" ? (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex w-full flex-col gap-5"
            >
              {(error || errorGoogle) && (
                <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {(error as any)?.response?.data?.message ||
                    (errorGoogle as any)?.response?.data?.message ||
                    error?.message ||
                    errorGoogle?.message ||
                    "Sign-in failed. Please try again."}
                </div>
              )}

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Email"
                        className={inputClassName}
                        disabled={isPending || isPendingGoogle}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder={t.auth.passwordPlaceholder}
                          className={`${inputClassName} pr-12`}
                          disabled={isPending || isPendingGoogle}
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                          tabIndex={-1}
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end -mt-2">
                <Link
                  href="/forgot-password"
                  className="text-sm text-primary-main hover:underline"
                >
                  {t.auth.forgotPassword}
                </Link>
              </div>

              <TurnstileWidget
                action="login"
                onToken={setTurnstileToken}
                resetKey={turnstileReset}
              />

              <Button
                type="submit"
                disabled={isPending || isPendingGoogle}
                className="h-12 w-full rounded-[10px] bg-primary-main text-base font-bold text-white hover:bg-primary-dark cursor-pointer"
              >
                {isPending ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin text-white" />
                ) : null}
                {t.auth.submitLogin}
              </Button>
            </form>
          </Form>
        ) : (
          <div className="flex flex-col gap-4">
            {otpErr && (
              <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {otpErr}
              </div>
            )}
            {otpMsg && !otpErr && (
              <div className="rounded-[10px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {otpMsg}
              </div>
            )}
            <Input
              type="email"
              value={otpEmail}
              onChange={(e) => setOtpEmail(e.target.value)}
              placeholder="Email"
              className={inputClassName}
              disabled={otpBusy}
            />
            {otpRequested && (
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder={t.auth.otpPlaceholder}
                className={inputClassName}
                disabled={otpBusy}
              />
            )}
            <TurnstileWidget
              action="otp"
              onToken={setTurnstileToken}
              resetKey={turnstileReset}
            />
            <Button
              type="button"
              onClick={otpRequested ? handleVerifyOtp : handleRequestOtp}
              disabled={otpBusy}
              className="h-12 w-full rounded-[10px] bg-primary-main text-base font-bold text-white hover:bg-primary-dark cursor-pointer"
            >
              {otpBusy && <Loader2 className="mr-2 h-5 w-5 animate-spin text-white" />}
              {otpRequested ? t.auth.verifyOtp : t.auth.sendOtp}
            </Button>
            {!otpRequested && (
              <Button
                type="button"
                variant="outline"
                onClick={handleRequestMagicLink}
                disabled={otpBusy}
                className="h-11 w-full rounded-[10px] border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {locale === "en" ? "Send Magic Sign-In Link" : "Gửi liên kết đăng nhập (Magic Link)"}
              </Button>
            )}
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-xs text-gray-400 uppercase">{t.auth.orContinueWith}</span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <div className="flex flex-col gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => googleLogin()}
            disabled={isPending || isPendingGoogle}
            className="h-12 w-full rounded-[10px] border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Image src="/icons/auth/google.svg" alt="Google" width={20} height={20} />
            {t.auth.googleBtn}
          </Button>

          {githubConfig.enabled && (
            <Button
              type="button"
              variant="outline"
              onClick={handleGithubLogin}
              disabled={isPending || isPendingGoogle}
              className="h-12 w-full rounded-[10px] border border-slate-300 bg-slate-900 text-sm font-semibold text-white hover:bg-slate-800 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Github size={18} color="#fff" />
              {t.auth.githubBtn}
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={handleDemoStudent}
            disabled={isPending || isPendingGoogle}
            className="h-11 w-full rounded-[10px] border border-cyan-200 bg-cyan-50 text-sm font-semibold text-cyan-800 hover:bg-cyan-100 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles size={16} />
            {t.auth.demoBtn}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
