"use client";

import Image from "next/image";
import React from "react";
import { useT } from "@/lib/i18n/dictionary";

export function Connect() {
  const { t } = useT();
  const audiences = t.home.audiences;

  return (
    <section className="bg-white pb-16 pt-20 md:pb-20 md:pt-40">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center gap-10 px-4 md:px-10 lg:flex-row lg:gap-20">
        <div className="flex w-full flex-1 flex-col gap-8">
          <div className="flex flex-col gap-6">
            <div className="home-section-label w-fit">{t.home.audienceLabel}</div>
            <h2 className="font-heading text-[32px] font-extrabold leading-10 md:text-[48px] md:leading-[64px]">
              <span className="block text-text-primary">{t.home.audienceTitle1}</span>
              <span className="block text-brand-gradient">
                {t.home.audienceTitle2}
              </span>
            </h2>
          </div>

          <div className="flex flex-col gap-4">
            {audiences.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <div className="flex h-7 items-center">
                  <Image
                    src="/icons/home/tick-bold.svg"
                    alt=""
                    width={24}
                    height={24}
                    className="size-6 shrink-0"
                  />
                </div>
                <div className="flex flex-1 flex-col">
                  <h3 className="font-heading text-lg font-semibold leading-7 text-text-primary">
                    {item.title}
                  </h3>
                  <p className="text-base leading-6 text-text-secondary">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative h-[360px] w-full flex-1 overflow-hidden rounded-[40px] md:h-[480px] lg:h-[600px]">
          <Image
            src="/images/home/figma/benefits-image.png"
            alt={t.home.audienceTitle2}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      </div>
    </section>
  );
}
