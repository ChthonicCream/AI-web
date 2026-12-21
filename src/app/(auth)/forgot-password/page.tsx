"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForgotPassword } from "@/hooks/queries/auth/useForgotPassword";
import { Routes } from "@/lib/routes/routes";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";
import { useT } from "@/lib/i18n/dictionary";

const forgotSchema = z.object({
  email: z
    .string()
    .min(1, "Email không được để trống")
    .email("Email không hợp lệ"),
});

type ForgotPasswordFormData = z.infer<typeof forgotSchema>;

const inputClassName =
  "h-[54px] w-full rounded-[10px] border border-[rgba(145,158,171,0.32)] px-3.5 text-base leading-6 placeholder:text-text-disabled focus-visible:border-primary-main focus-visible:ring-primary-main/20";

function ForgotPasswordPage() {
  const { t } = useT();
  const { mutate: forgotPassword, isPending, error } = useForgotPassword();
  const [turnstileToken, setTurnstileToken] = React.useState("");
  const [turnstileReset, setTurnstileReset] = React.useState(0);
  const router = useRouter();

  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    forgotPassword(
      {
        ...data,
        ...(turnstileToken ? { turnstileToken } : {}),
      } as any,
      {
        onError: () => setTurnstileReset((n) => n + 1),
      },
    );
  };

  return (
    <div className="flex w-full flex-col items-center gap-10">
      <div className="flex w-full flex-col items-center gap-4 text-center">
        <h1 className="text-[32px] font-normal leading-[48px] text-text-primary">
          {t.authExtra.forgotTitle}
        </h1>
        <p className="text-sm leading-[22px] text-text-secondary">
          {t.authExtra.forgotSubtitle}
        </p>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex w-full flex-col gap-6"
        >
          {error && (
            <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {(error as any)?.response?.data?.message ||
                error.message ||
                "Đã xảy ra lỗi khi gửi yêu cầu. Vui lòng thử lại."}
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
                    disabled={isPending}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <TurnstileWidget
            action="forgot-password"
            onToken={setTurnstileToken}
            resetKey={turnstileReset}
          />
          <Button
            type="submit"
            disabled={isPending}
            className="h-12 w-full rounded-[10px] bg-primary-main text-[15px] font-bold leading-[26px] text-white hover:bg-primary-main/90 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Đang gửi yêu cầu...
              </>
            ) : (
              t.authExtra.forgotSubmit
            )}
          </Button>
        </form>
      </Form>

      <button
        type="button"
        onClick={() => router.push(Routes.login)}
        className="flex w-full cursor-pointer items-center justify-center gap-2 text-sm leading-[22px] text-text-secondary hover:text-primary-main"
        disabled={isPending}
      >
        <span>←</span>
        {t.authExtra.backToLogin}
      </button>
    </div>
  );
}

export default ForgotPasswordPage;
