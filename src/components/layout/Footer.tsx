"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Routes } from "@/lib/routes/routes";
import { useT } from "@/lib/i18n/dictionary";

function Footer() {
  const { t } = useT();

  return (
    <footer className="border-t border-dashed border-[rgba(145,158,171,0.24)] bg-white pt-16 md:pt-20">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col px-4 md:px-10">
        {/* Head */}
        <div className="flex flex-col gap-10 py-6 lg:flex-row lg:items-start lg:gap-0">
          <div className="flex min-w-0 flex-1 flex-col items-start lg:min-w-[472px]">
            <div className="flex w-full max-w-[400px] flex-col items-start">
              <div className="w-full pb-8">
                <Image
                  src="/images/logo-footer.png"
                  alt="AI Study Hub"
                  width={204}
                  height={40}
                  className="h-10 w-[204px] object-contain"
                />
              </div>
              <p className="text-base leading-6 text-text-primary">
                {t.footer.description}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-8 sm:flex-row sm:gap-0 lg:min-w-[472px]">
            <div className="flex min-w-[200px] flex-1 flex-col gap-6 pt-5">
              <h3 className="text-lg font-bold leading-7 text-text-primary">
                {t.footer.accountHeading}
              </h3>
              <div className="flex flex-col gap-2">
                <Link
                  href={Routes.courses}
                  className="text-sm leading-[22px] text-text-primary transition-colors hover:text-primary-main"
                >
                  {t.footer.explore}
                </Link>
                <Link
                  href={Routes.checkout}
                  className="text-sm leading-[22px] text-text-primary transition-colors hover:text-primary-main"
                >
                  {t.footer.cart}
                </Link>
                <Link
                  href={Routes.favorite}
                  className="text-sm leading-[22px] text-text-primary transition-colors hover:text-primary-main"
                >
                  {t.footer.wishlist}
                </Link>
              </div>
            </div>

            <div className="flex min-w-[200px] flex-1 flex-col gap-6 pt-5">
              <h3 className="text-lg font-bold leading-7 text-text-primary">
                {t.footer.brandHeading}
              </h3>
              <div className="flex flex-col gap-2">
                <Link
                  href={Routes.abouts}
                  className="text-sm leading-[22px] text-text-primary transition-colors hover:text-primary-main"
                >
                  {t.footer.about}
                </Link>
                <Link
                  href={Routes.contact}
                  className="text-sm leading-[22px] text-text-primary transition-colors hover:text-primary-main"
                >
                  {t.footer.contact}
                </Link>
                <Link
                  href={Routes.instructors}
                  className="text-sm leading-[22px] text-text-primary transition-colors hover:text-primary-main"
                >
                  {t.footer.instructors}
                </Link>
                <Link
                  href={Routes.faq}
                  className="text-sm leading-[22px] text-text-primary transition-colors hover:text-primary-main"
                >
                  {t.footer.faq}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Contact row */}
        <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-2">
          <div className="flex flex-1 items-center gap-2 py-2.5">
            <Image
              src="/icons/footer/location.svg"
              alt=""
              width={24}
              height={24}
            />
            <span className="text-base leading-6 text-text-primary">
              {t.footer.location}
            </span>
          </div>
          <div className="flex flex-1 items-center gap-2 py-2.5">
            <Image src="/icons/footer/sms.svg" alt="" width={24} height={24} />
            <a
              href="mailto:contact@ai-hub.ap.vn"
              className="text-lg font-bold leading-7 text-text-primary transition-colors hover:text-primary-main"
            >
              contact@ai-hub.ap.vn
            </a>
          </div>
        </div>

        <div className="h-px w-full bg-[rgba(145,158,171,0.24)]" />

        {/* End */}
        <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="py-2.5 text-sm leading-[22px] text-text-secondary">
            {t.footer.copyright}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-2.5">
            <Link
              href={Routes.termOfUse}
              className="text-sm leading-[22px] text-text-primary transition-colors hover:text-primary-main"
            >
              {t.footer.terms}
            </Link>
            <span
              className="hidden h-4 w-px bg-[rgba(145,158,171,0.32)] sm:block"
              aria-hidden
            />
            <Link
              href={Routes.policy}
              className="text-sm leading-[22px] text-text-primary transition-colors hover:text-primary-main"
            >
              {t.footer.privacy}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
