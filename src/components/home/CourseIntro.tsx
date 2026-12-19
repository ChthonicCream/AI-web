"use client";

import React from "react";
import { useT } from "@/lib/i18n/dictionary";

export function CourseIntro() {
  const { t } = useT();
  return (
    <div className="flex w-full flex-col gap-4">
      <h2 className="font-heading max-w-[568px] text-[32px] font-extrabold leading-10 text-text-primary md:text-[48px] md:leading-[64px]">
        <span>{t.courseIntro.titlePrefix}</span>
        <span className="text-brand-gradient">{t.courseIntro.titleAccent}</span>
      </h2>
      <p className="max-w-[850px] text-base leading-6 text-text-primary md:text-xl md:leading-[30px]">
        {t.courseIntro.subtitle}
      </p>
    </div>
  );
}
