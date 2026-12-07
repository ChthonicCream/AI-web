"use client";

import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useVerify } from "@/hooks/queries/auth/useVerify";
import { useGetOtp } from "@/hooks/queries/auth/useGetOtp";
import { useAuthStore } from "@/store/slices/auth.slice";
import { Routes } from "@/lib/routes/routes";

function VerifyAccountPage() {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const router = useRouter();
  const user = useAuthStore.getState().user;
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const { mutate: verify, isPending, error } = useVerify();
  const { mutate: resendOtp, isPending: isResendingOtp } = useGetOtp();

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    const verificationCode = code.join("");
    if (verificationCode.length !== 6) {
      return;
    }
    if (!user?.email) {
      return;
    }

    verify({
      email: user.email,
      code: verificationCode,
    });
  };

  const handleResendCode = () => {
    if (user?.email) {
      resendOtp({ email: user.email });
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-10">
      <div className="flex w-full flex-col items-center gap-4 text-center">
        <h1 className="text-[32px] font-normal leading-[48px] text-text-primary">
          Xác thực tài khoản
        </h1>
        <p className="text-sm leading-[22px] text-text-secondary">
          Chúng tôi đã gửi mã xác nhận gồm 6 chữ số qua email. Vui lòng nhập mã
          vào ô bên dưới để xác minh email của bạn.
        </p>
      </div>

      <div className="flex w-full flex-col gap-6">
        {error && (
          <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-600">
            {error.message || "Mã xác thực không hợp lệ. Vui lòng thử lại."}
          </div>
        )}

        <div className="flex justify-center gap-2">
          {code.map((digit, index) => (
            <Input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              value={digit}
              onChange={(e) => handleCodeChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="size-12 rounded-[10px] border border-[rgba(145,158,171,0.32)] text-center text-lg font-semibold focus-visible:border-primary-main focus-visible:ring-primary-main/20"
              maxLength={1}
              disabled={isPending}
            />
          ))}
        </div>

        <Button
          onClick={handleVerify}
          disabled={isPending || code.some((digit) => !digit) || !user?.email}
          className="h-12 w-full rounded-[10px] bg-primary-main text-[15px] font-bold leading-[26px] text-white hover:bg-primary-main/90 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Đang xác thực...
            </>
          ) : (
            "Xác thực tài khoản"
          )}
        </Button>

        <div className="text-center text-sm leading-[22px]">
          <span className="text-text-secondary">Bạn không nhận được mã? </span>
          <button
            type="button"
            onClick={handleResendCode}
            className="cursor-pointer font-semibold text-primary-main hover:underline disabled:cursor-not-allowed disabled:text-gray-400"
            disabled={isPending || isResendingOtp || !user?.email}
          >
            {isResendingOtp ? "Đang gửi..." : "Gửi lại mã"}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => router.push(Routes.login)}
        className="flex w-full cursor-pointer items-center justify-center gap-2 text-sm leading-[22px] text-text-secondary hover:text-primary-main"
        disabled={isPending}
      >
        <span>←</span>
        Quay lại đăng nhập
      </button>
    </div>
  );
}

export default VerifyAccountPage;
