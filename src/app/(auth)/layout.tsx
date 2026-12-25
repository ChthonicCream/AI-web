"use client";

import React, { PropsWithChildren } from "react";
import Image from "next/image";
import Link from "next/link";
import { Routes } from "@/lib/routes/routes";

function AuthLayout({ children }: PropsWithChildren) {
  return (
    <div className="relative min-h-screen w-full bg-white lg:flex lg:min-h-screen">
      {/* Left banner — Figma: 800×1024, p-24, image radius 24 */}
      <div className="relative hidden h-screen lg:sticky lg:top-0 w-[55.56%] max-w-[800px] shrink-0 items-center overflow-hidden p-6 lg:flex">
        <div className="relative h-full w-full overflow-hidden rounded-3xl">
          <Image
            src="/images/auth/banner.png"
            alt=""
            fill
            className="object-cover"
            priority
            sizes="800px"
          />
        </div>
      </div>

      {/* Right form area */}
      <div className="flex min-h-screen flex-1 items-center justify-center px-6 py-6 overflow-y-auto">
        <div className="flex w-full max-w-[380px] flex-col items-center">
          <Link
            href={Routes.home}
            className="mb-1 flex w-full justify-center pb-2"
          >
            <Image
              src="/images/logo.png"
              alt="AI Study Hub"
              width={204}
              height={40}
              className="h-10 w-[204px] object-contain"
              priority
            />
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
