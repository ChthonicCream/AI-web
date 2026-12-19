"use client";

import React from "react";
import { HeaderSection } from "@/components/common/HeaderSection";
import { useT } from "@/lib/i18n/dictionary";

function PolicyPrivacyPage() {
  const { t } = useT();

  return (
    <div>
      <HeaderSection
        title={t.legal.privacyTitle}
        label={t.legal.home}
        subLabel={t.legal.privacyTitle}
      />
      <div className="py-12 lg:py-32 px-6 md:max-w-3xl max-w-sm lg:max-w-5xl xl:max-w-7xl mx-auto w-full flex flex-col items-center justify-center h-full">
        <div className="lg:w-[70%] flex flex-col gap-6">
          {t.legal.privacyItems.map((item, idx) => (
            <div key={idx}>
              <div className="font-bold text-2xl leading-9">{item.title}</div>
              <div className="text-secondary mt-2 space-y-1.5">
                {item.paragraphs.map((p, pi) => (
                  <p key={pi}>{p}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PolicyPrivacyPage;
