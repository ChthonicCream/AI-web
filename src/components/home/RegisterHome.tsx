"use client";

import Image from "next/image";
import React from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/slices/auth.slice";
import { Routes } from "@/lib/routes/routes";
import { ArrowRight } from "iconsax-react";

export function RegisterHome() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore.getState();

  const handleNavigateToCourse = () => {
    if (!isAuthenticated) {
      handleNavigateToLogin();
      return;
    }
    router.push(Routes.courses);
  };

  const handleNavigateToLogin = () => {
    router.push(Routes.login);
  };

  return (
    <section className="px-4 py-20 md:px-10 md:py-[120px]">
      <div className="relative mx-auto flex h-auto min-h-[480px] w-full max-w-[1280px] items-center overflow-hidden rounded-[48px] bg-[#F4F6F8] p-8 md:min-h-[600px] md:p-20">
        <img
          src="/icons/home/newsletter-bg.svg"
          alt=""
          className="pointer-events-none absolute inset-0 size-full object-cover"
        />

        <div className="relative z-10 flex w-full flex-col items-center gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <div className="relative h-[280px] w-full max-w-[520px] md:h-[420px] lg:h-[520px] lg:flex-1">
            <Image
              src="/images/home/figma/newsletter.png"
              alt="Đăng ký nhận bản tin"
              fill
              className="object-contain"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>

          <div className="flex w-full max-w-[520px] flex-col gap-8 lg:flex-1">
            <div className="flex flex-col gap-4">
              <h2 className="font-heading text-[32px] font-extrabold leading-10 text-text-primary md:text-[48px] md:leading-[64px]">
                Đăng ký nhận bản tin của chúng tôi
              </h2>
              <p className="text-base leading-6 text-text-primary md:text-xl md:leading-[30px]">
                Nhận ưu đãi độc quyền & thông tin mới nhất mỗi tuần!
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-12 flex-1 items-center gap-2 rounded-full bg-white px-4 py-3">
                <Image
                  src="/icons/home/sms.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 shrink-0"
                />
                <input
                  type="email"
                  placeholder="Nhập địa chỉ email"
                  className="w-full border-0 bg-transparent text-base leading-6 text-text-primary outline-none placeholder:text-text-disabled"
                  aria-label="Nhập địa chỉ email"
                />
              </div>
              <button
                type="button"
                onClick={handleNavigateToCourse}
                className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary-main px-[22px] py-[11px] text-[15px] font-bold leading-[26px] text-white transition-opacity hover:opacity-90"
              >
                Đăng ký
                <ArrowRight size="24" color="#FFF"/>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
