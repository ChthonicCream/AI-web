"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRegister } from "@/hooks/queries/auth/useRegister";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/slices/auth.slice";
import { useGoogleLogin } from "@react-oauth/google";
import { useLoginGoogleMain } from "@/hooks/queries/auth/useLogin";
import Link from "next/link";
import { Routes } from "@/lib/routes/routes";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";
import { useT } from "@/lib/i18n/dictionary";

const registerSchema = z.object({
  name: z.string().min(1, "Tên không được để trống"),
  email: z
    .string()
    .min(1, "Email không được để trống")
    .email("Email không hợp lệ"),
  password: z
    .string()
    .min(1, "Mật khẩu không được để trống")
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});

type RegisterFormData = z.infer<typeof registerSchema>;

const inputClassName =
  "h-[54px] w-full rounded-[10px] border border-[rgba(145,158,171,0.32)] px-3.5 text-base leading-6 placeholder:text-text-disabled focus-visible:border-primary-main focus-visible:ring-primary-main/20";

function RegisterPage() {
  const { t } = useT();
  const { mutate: register, isPending, error } = useRegister();
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const router = useRouter();
  const setUserDraft = useAuthStore((state) => state.setUserDraft);
  const {
    mutate: loginGoogle,
    isPending: isPendingGoogle,
    error: errorGoogle,
  } = useLoginGoogleMain();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    const dataToRegister = {
      fullName: data.name.trim(),
      email: data.email.trim(),
      password: data.password,
      passwordConfirmation: data.password,
      ...(turnstileToken ? { turnstileToken } : {}),
    };
    setUserDraft(
      {
        id: "",
        name: data.name.trim(),
        email: data.email.trim(),
      } as any,
      "",
    );
    register(dataToRegister, {
      onError: () => setTurnstileReset((n) => n + 1),
    });
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (response) => {
      try {
        loginGoogle({
          accessToken: response.access_token,
          idToken: "",
        });
      } catch (error) {
        console.error("Error processing Google login:", error);
      }
    },
    onError: (error) => {
      console.error("Google login error:", error);
    },
    scope: "openid profile email",
    flow: "implicit",
  });

  const handleGoogleLogin = () => {
    googleLogin();
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="flex w-full flex-col items-center gap-10">
      <div className="flex w-full flex-col items-center gap-2 text-center">
        <h1 className="text-[32px] font-normal leading-[48px] text-text-primary">
          {t.authExtra.registerTitle}
        </h1>
        <p className="flex flex-wrap items-center justify-center gap-1 text-sm leading-[22px]">
          <span className="text-text-primary">{t.authExtra.hasAccount}</span>
          <button
            type="button"
            onClick={() => router.push(Routes.login)}
            className="cursor-pointer text-sm font-semibold leading-[22px] text-primary-main hover:underline"
          >
            {t.nav.login}
          </button>
        </p>
      </div>

      <div className="flex w-full flex-col gap-6">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex w-full flex-col gap-6"
          >
            {(error || errorGoogle) && (
              <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {(error as any)?.response?.data?.message ||
                  (errorGoogle as any)?.response?.data?.message ||
                  error?.message ||
                  errorGoogle?.message ||
                  "Đã xảy ra lỗi khi đăng kí. Vui lòng thử lại."}
              </div>
            )}

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder={t.authExtra.registerNamePlaceholder}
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
                        placeholder="Mật khẩu"
                        className={`${inputClassName} pr-12`}
                        disabled={isPending || isPendingGoogle}
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={togglePasswordVisibility}
                        className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-text-secondary hover:text-text-primary"
                        disabled={isPending || isPendingGoogle}
                        aria-label={
                          showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                        }
                      >
                        {showPassword ? (
                          <Eye className="size-5" />
                        ) : (
                          <EyeOff className="size-5" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="text-center text-xs leading-5 text-text-secondary">
              <div>{t.authExtra.agreePrefix}</div>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
                <Link
                  href={Routes.termOfUse}
                  className="underline hover:text-primary-main"
                >
                  {t.authExtra.termsLink}
                </Link>
                <span>{t.authExtra.and}</span>
                <Link
                  href={Routes.policy}
                  className="underline hover:text-primary-main"
                >
                  {t.authExtra.privacyLink}
                </Link>
              </div>
            </div>

            <div className="flex w-full flex-col gap-3">
              <TurnstileWidget
                action="signup"
                onToken={setTurnstileToken}
                resetKey={turnstileReset}
              />
              <Button
                type="submit"
                disabled={isPending || isPendingGoogle}
                className="h-12 w-full rounded-[10px] bg-primary-main text-[15px] font-bold leading-[26px] text-white hover:bg-primary-main/90 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    {t.authExtra.registering}
                  </>
                ) : (
                  t.authExtra.registerSubmit
                )}
              </Button>

              <Button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isPending || isPendingGoogle}
                variant="outline"
                className="h-12 w-full gap-2 rounded-[10px] border-none bg-[rgba(145,158,171,0.08)] text-[15px] font-normal leading-[26px] text-text-primary hover:bg-[rgba(145,158,171,0.16)] disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                <Image
                  src="/icons/auth/google.svg"
                  alt=""
                  width={24}
                  height={24}
                />
                Đăng ký với Google
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

export default RegisterPage;
