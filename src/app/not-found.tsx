"use client";

import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Routes } from "@/lib/routes/routes";
import { useT } from "@/lib/i18n/dictionary";

export default function NotFound() {
  const router = useRouter();
  const { t } = useT();

  const handleGoBack = () => {
    router.push(Routes.home);
  };

  return (
    <div className="min-h-screen py-6 px-6 md:px-10 flex flex-col bg-slate-50">
      <div>
        <Image
          className="cursor-pointer h-10 w-auto object-contain"
          onClick={handleGoBack}
          src="/images/logo.png"
          alt="AI Study Hub"
          width={182}
          height={40}
        />
      </div>
      <div className="flex flex-col items-center justify-center gap-8 flex-1 py-12 text-center">
        <div>
          <div className="text-7xl font-extrabold text-primary-main">404</div>
          <div className="text-3xl font-bold text-slate-900 mt-2">
            {t.notFound.title}
          </div>
          <p className="text-slate-600 mt-3 max-w-md">
            {t.notFound.description}
          </p>
        </div>
        <Button onClick={handleGoBack} className="inline-flex items-center gap-2">
          <ArrowLeft size={18} color="white" />
          <span className="text-sm font-semibold text-white">
            {t.notFound.backHome}
          </span>
        </Button>
      </div>
    </div>
  );
}
