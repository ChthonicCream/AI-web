"use client";

import React from "react";
import { useT } from "@/lib/i18n/dictionary";

export function Explore() {
  const { t } = useT();
  const steps = t.home.steps;

  return (
    <section className="bg-background-neutral py-20 md:py-40">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center gap-[60px] px-4 md:px-10">
        <div className="flex w-full flex-col items-center gap-6 text-center">
          <div className="home-section-label">{t.home.howLabel}</div>
          <div className="flex w-full flex-col items-center gap-2">
            <h2 className="font-heading text-[32px] font-extrabold leading-10 md:text-[48px] md:leading-[64px]">
              <span className="block text-text-primary">{t.home.howTitle1}</span>
              <span className="block text-brand-gradient">{t.home.howTitle2}</span>
            </h2>
            <p className="max-w-[1000px] text-base leading-6 text-text-primary md:text-xl md:leading-[30px]">
              {t.home.howSubtitle}
            </p>
          </div>
        </div>

        <div className="grid w-full grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {steps.map((step) => (
            <div
              key={step.number}
              className="flex flex-col items-center px-4 text-center"
            >
              <div className="pb-4">
                <span
                  className={`font-heading text-[72px] font-normal leading-none md:text-[96px] ${step.numberColor}`}
                >
                  {step.number}
                </span>
              </div>
              <h3 className="font-heading pb-4 text-xl font-bold leading-[30px] text-text-primary">
                {step.title}
              </h3>
              <p className="text-base leading-6 text-text-secondary">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
