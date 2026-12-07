"use client";

import Image from "next/image";
import React from "react";
import { useRouter } from "next/navigation";
import { Routes } from "@/lib/routes/routes";
import { useAuthStore } from "@/store/slices/auth.slice";
import { ArrowRight } from "iconsax-react";

const checklist = [
  "Học từ nền tảng đến chuyên sâu",
  "Thực hành qua dự án thực tế",
  "Chủ động học theo tốc độ của bạn",
];

export function Banner() {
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
    <section className="relative flex w-full flex-col items-center overflow-x-clip bg-white pt-20 xl:h-[910px] xl:overflow-hidden xl:pt-40">
      {/* Background glows — Figma radial gradients */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          backgroundImage: [
            "radial-gradient(circle at 0% 100%, rgba(32,180,197,0.12) 0%, rgba(32,180,197,0) 40%)",
            "radial-gradient(circle at 100% 0%, rgba(32,180,197,0.16) 0%, rgba(32,180,197,0) 40%)",
          ].join(", "),
        }}
      />

      {/*
        Figma Container (1280×640):
        Left x=40 w=340 | gap 24 | Image x=404 w=472 | gap 24 | Stack x=900 w=340 h=420 y=220
      */}
      <div className="relative isolate mx-auto flex w-full max-w-[1280px] flex-col items-center gap-10 px-4 pb-16 md:px-10 xl:h-[640px] xl:flex-row xl:items-end xl:gap-6 xl:pb-0">
        {/* Left — 340×640, gap 48, content vertically centered */}
        <div className="relative z-[3] flex w-full flex-col items-start justify-center gap-8 overflow-visible xl:h-[640px] xl:w-[340px] xl:shrink-0 xl:gap-12">
          <div className="flex w-full flex-col gap-4 text-text-primary">
            {/* Title overflows left column in Figma (462px > 340px) — keep visible */}
            <h1 className="font-heading text-[40px] font-extrabold leading-[50px] md:text-[56px] md:leading-[70px] xl:w-max xl:text-[72px] xl:leading-[90px]">
              <span className="block">Làm Chủ</span>
              <span className="block">Công Nghệ AI</span>
            </h1>
            <p className="max-w-[340px] text-base leading-6 md:text-xl md:leading-[30px]">
              Chúng tôi không chỉ dạy code.
              <br />
              Chúng tôi kiến tạo tương lai.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {checklist.map((item) => (
              <div key={item} className="flex items-center gap-3">
                <Image
                  src="/icons/home/tick-circle.svg"
                  alt=""
                  width={24}
                  height={24}
                />
                <span className="text-base leading-6 text-text-primary">
                  {item}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleNavigateToCourse}
            className="inline-flex h-12 w-fit shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary-main px-[22px] py-[11px] text-[15px] font-bold leading-[26px] text-white transition-opacity hover:opacity-90"
          >
            Bắt đầu miễn phí
            <ArrowRight size="24" color="#FFF"/>
          </button>
        </div>

        {/* Main image — 472×640, rounded 40 */}
        <div className="relative z-[2] h-[420px] w-full overflow-hidden rounded-[40px] md:h-[520px] xl:h-[640px] xl:w-[472px] xl:shrink-0">
          <Image
            src="/images/home/figma/hero-main.png"
            alt="Làm chủ công nghệ AI"
            fill
            className="object-cover"
            priority
            sizes="(max-width: 1280px) 100vw, 472px"
          />
        </div>

        {/* Stat stack — 340×420, bottom-aligned, border primary 20% */}
        <div className="relative z-[1] flex h-[360px] w-full max-w-[340px] shrink-0 flex-col items-center justify-end overflow-hidden rounded-[40px] border-2 border-[rgba(25,191,206,0.2)] p-4 md:h-[420px] xl:h-[420px] xl:w-[340px]">
          <Image
            src="/images/home/figma/hero-stack.png"
            alt=""
            fill
            className="rounded-[40px] object-cover"
            sizes="340px"
          />
          <div className="relative z-10 flex w-full flex-col gap-2 rounded-[32px] bg-white px-8 py-4 shadow-[0px_40px_40px_rgba(145,158,171,0.48)]">
            <p className="text-[40px] font-medium leading-[50px] text-[#6D5DF6] md:text-[48px] md:leading-[60px]">
              +96,3%
            </p>
            <p className="text-base leading-6 text-text-primary md:text-xl md:leading-[30px]">
              Học viên tự tin hơn khi học và ứng dụng lập trình.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
