"use client";

import Image from "next/image";
import React from "react";
import { useT } from "@/lib/i18n/dictionary";

export function AboutsUs() {
  const { t } = useT();
  const whyCards = t.home.whyCards;

  return (
    <section className="bg-white pb-16 pt-20 md:pb-20 md:pt-40">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center gap-[60px] px-4 md:px-10">
        <div className="flex w-full flex-col items-center gap-6">
          <div className="home-section-label">{t.home.whyLabel}</div>
          <div className="flex w-full flex-col items-center gap-2">
            <h2 className="font-heading text-center text-[32px] font-extrabold leading-10 text-brand-gradient md:text-[48px] md:leading-[64px]">
              {t.home.whyTitle}
            </h2>
            <p className="max-w-[980px] text-center text-base leading-6 text-text-primary md:text-xl md:leading-[30px]">
              {t.home.whySubtitle}
            </p>
          </div>
        </div>

        <div className="grid w-full grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="relative min-h-[420px] overflow-hidden rounded-[40px] lg:col-span-7 lg:min-h-[720px]">
            <Image
              src="/images/instructor/gv-1.jpg"
              alt={t.home.whyTitle}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 58vw"
            />
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            {whyCards.map((card) => (
              <div
                key={card.number}
                className="flex w-full flex-col gap-6 rounded-[32px] bg-background-neutral p-6"
              >
                <div className="flex flex-col gap-1">
                  <h3 className="font-heading text-xl font-bold leading-8 text-text-primary md:text-2xl md:leading-9">
                    {card.title}
                  </h3>
                  <p className="text-base leading-6 text-text-secondary">
                    {card.description}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-full bg-primary-main p-3">
                    <Image
                      src={card.icon}
                      alt=""
                      width={24}
                      height={24}
                      className="size-6"
                    />
                  </div>
                  <span className="font-heading text-[32px] font-bold leading-[48px] text-text-disabled">
                    {card.number}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
