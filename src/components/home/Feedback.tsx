"use client";

import Image from "next/image";
import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/pagination";
import { useT } from "@/lib/i18n/dictionary";

export function Feedback() {
  const { t } = useT();
  const reviews = t.home.reviews;
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);

  return (
    <section className="overflow-hidden bg-white pt-16 md:pt-20">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-12 px-4 md:gap-16 md:px-10">
        <div className="flex w-full flex-col items-center gap-4 text-center">
          <h2 className="font-heading text-[32px] font-extrabold leading-10 md:text-[48px] md:leading-[64px]">
            <span className="text-brand-gradient">{t.home.feedbackTitleAccent}</span>
            <span className="text-text-primary">{t.home.feedbackTitleRest}</span>
          </h2>
          <p className="text-lg leading-7 text-text-primary">
            {t.home.feedbackSubtitle}
          </p>
        </div>

        <div className="w-full">
          <Swiper
            modules={[Autoplay, Pagination]}
            onSwiper={setSwiper}
            onSlideChange={(instance) => setActiveIndex(instance.realIndex)}
            spaceBetween={32}
            slidesPerView="auto"
            loop
            grabCursor
            speed={700}
            autoplay={{
              delay: 3500,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            className="!overflow-visible"
          >
            {reviews.map((review) => (
              <SwiperSlide
                key={review.handle}
                className="!w-[min(456px,85vw)]"
              >
                <article className="flex h-full min-h-[280px] flex-col gap-8 rounded-3xl bg-background-neutral p-8">
                  <div className="flex flex-col gap-5">
                    <div className="flex items-center justify-between">
                      <Image
                        src="/icons/home/quote.svg"
                        alt=""
                        width={40}
                        height={32}
                        className="h-8 w-10"
                      />
                      <div className="flex items-center">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Image
                            key={index}
                            src="/icons/home/star.svg"
                            alt=""
                            width={20}
                            height={20}
                            className="size-5"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-base leading-6 text-text-primary">
                      {review.content}
                    </p>
                  </div>

                  <div className="mt-auto flex h-12 items-center gap-4">
                    <Image
                      src={review.image}
                      alt={review.name}
                      width={48}
                      height={48}
                      className="size-12 rounded-full object-cover"
                    />
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold leading-[22px] text-text-primary">
                        {review.name}
                      </span>
                      <span className="text-sm leading-[22px] text-text-secondary">
                        {review.handle}
                      </span>
                    </div>
                  </div>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        <div className="flex items-center justify-center gap-2 pb-2">
          {reviews.map((review, index) => (
            <button
              key={review.handle}
              type="button"
              aria-label={`Slide ${index + 1}`}
              onClick={() => swiper?.slideToLoop(index)}
              className={`size-2.5 rounded-full transition-colors ${
                activeIndex === index
                  ? "bg-primary-main"
                  : "bg-primary-main/20 hover:bg-primary-main/40"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
