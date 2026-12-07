"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { LIST_FOUNDATION } from "@/contants/about";
import { Feedback } from "@/components/home/Feedback";
import { RegisterHome } from "@/components/home/RegisterHome";
import { Routes } from "@/lib/routes/routes";
import { useAuthStore } from "@/store/slices/auth.slice";

function AboutPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore.getState();

  const handleScrollToAbout = () => {
    document
      .getElementById("section-2")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNavigateToCourse = () => {
    if (!isAuthenticated) {
      router.push(Routes.login);
      return;
    }
    router.push(Routes.courses);
  };

  return (
    <div className="flex flex-col">
      {/* Banner — 1440×600 */}
      <section className="relative flex h-[400px] w-full items-center justify-center overflow-hidden py-16 md:h-[600px] md:py-[100px]">
        <Image
          src="/images/about/figma/banner.png"
          alt=""
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/80" />
        <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col items-center gap-8 px-6 text-center">
          <div className="flex w-full flex-col items-center gap-4">
            <p className="text-xl font-bold leading-[30px] text-[#6D5DF6]">
              Tầm nhìn của chúng tôi
            </p>
            <h1 className="max-w-[1152px] text-xl font-bold leading-8 text-white md:text-[32px] md:leading-[48px]">
              Chúng tôi hình dung một thế giới mà bất kỳ ai, ở bất kỳ đâu cũng
              có khả năng thay đổi cuộc sống của mình thông qua việc học.
            </h1>
          </div>
          <button
            type="button"
            onClick={handleScrollToAbout}
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-primary-main px-[22px] py-[11px] text-[15px] font-bold leading-[26px] text-white transition-opacity hover:opacity-90"
          >
            Xem thêm về chúng tôi
            <ArrowRight size={24} color="white" />
          </button>
        </div>
      </section>

      {/* About Section 1 */}
      <section
        id="section-2"
        className="bg-gradient-to-r from-white/15 via-[rgba(255,232,210,0.15)] to-[rgba(205,223,255,0.15)] pt-16 md:pt-[120px]"
      >
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-12 px-4 md:px-6 lg:flex-row lg:gap-16 lg:px-0">
          {/* Image collage — 568×803 */}
          <div className="relative hidden h-[640px] w-full max-w-[568px] shrink-0 overflow-visible lg:block lg:h-[803px] lg:flex-1">
            <div className="absolute left-[-40px] top-0 h-[400px] w-[300px] overflow-hidden rounded-2xl xl:left-[-80px] xl:top-[-40px] xl:h-[490px] xl:w-[370px]">
              <Image
                src="/images/about/figma/img-1.png"
                alt=""
                fill
                className="object-cover"
                sizes="370px"
              />
            </div>
            <div className="absolute right-0 top-0 h-[200px] w-[240px] overflow-hidden rounded-2xl xl:h-[249px] xl:w-[306px]">
              <Image
                src="/images/about/figma/img-2.png"
                alt=""
                fill
                className="object-cover"
                sizes="306px"
              />
            </div>
            <div className="absolute bottom-0 left-[40px] h-[400px] w-[320px] overflow-hidden rounded-2xl xl:left-[80px] xl:h-[490px] xl:w-[405px]">
              <Image
                src="/images/about/figma/img-3.png"
                alt=""
                fill
                className="object-cover"
                sizes="405px"
              />
            </div>
          </div>

          {/* Mobile images */}
          <div className="grid w-full grid-cols-2 gap-3 lg:hidden">
            <div className="relative col-span-1 row-span-2 min-h-[280px] overflow-hidden rounded-2xl">
              <Image
                src="/images/about/figma/img-1.png"
                alt=""
                fill
                className="object-cover"
                sizes="50vw"
              />
            </div>
            <div className="relative min-h-[130px] overflow-hidden rounded-2xl">
              <Image
                src="/images/about/figma/img-2.png"
                alt=""
                fill
                className="object-cover"
                sizes="50vw"
              />
            </div>
            <div className="relative min-h-[130px] overflow-hidden rounded-2xl">
              <Image
                src="/images/about/figma/img-3.png"
                alt=""
                fill
                className="object-cover"
                sizes="50vw"
              />
            </div>
          </div>

          <div className="flex w-full flex-1 flex-col gap-8">
            <div className="flex flex-col gap-2">
              <p
                className="w-fit bg-clip-text text-lg font-semibold leading-7 text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(143deg, #19BFCE 13.75%, #6D5DF6 86.47%)",
                }}
              >
                Hiểu về chúng tôi
              </p>
              <h2 className="text-2xl font-bold leading-9 text-text-primary md:text-[32px] md:leading-[48px]">
                Tìm hiểu về nền tảng học tập AI Study Hub
              </h2>
              <p className="text-base leading-6 text-text-secondary">
                AI Study Hub là nền tảng học tập trực tuyến hiện đại, mang đến
                trải nghiệm giáo dục linh hoạt và hiệu quả cho học sinh ở mọi
                lứa tuổi. Với triết lý &quot;học mọi lúc, mọi nơi&quot;, AI Study
                Hub nổi bật với những tính năng sau:
              </p>
            </div>

            <div className="flex flex-col gap-8">
              {LIST_FOUNDATION.map((item) => (
                <div key={item.title} className="flex items-start gap-4">
                  {item.icon}
                  <div className="flex flex-1 flex-col gap-2">
                    <h3 className="text-lg font-semibold leading-7 text-text-primary">
                      {item.title}
                    </h3>
                    <p className="text-base leading-6 text-text-secondary">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleNavigateToCourse}
              className="inline-flex h-12 w-fit cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-primary-main px-[22px] py-[11px] text-[15px] font-bold leading-[26px] text-white transition-opacity hover:opacity-90"
            >
              Học ngay hôm nay
              <ArrowRight size={24} color="white" />
            </button>
          </div>
        </div>
      </section>

      {/* About Section 2 — How we work */}
      <section className="bg-gradient-to-r from-white/15 via-[rgba(255,232,210,0.15)] to-[rgba(205,223,255,0.15)] py-16 md:py-[120px]">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col-reverse items-center gap-10 px-4 md:px-6 lg:flex-row lg:gap-16 lg:px-0">
          <div className="flex w-full flex-1 flex-col gap-8">
            <div className="flex flex-col gap-2">
              <p
                className="w-fit bg-clip-text text-lg font-semibold leading-7 text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(143deg, #19BFCE 13.75%, #6D5DF6 86.47%)",
                }}
              >
                Chúng tôi làm việc thế nào
              </p>
              <h2 className="text-2xl font-bold leading-9 text-text-primary md:text-[32px] md:leading-[48px]">
                Xây dựng sự nghiệp và nâng cao cuộc sống của bạn
              </h2>
              <p className="text-base leading-6 text-text-secondary">
                Tại AI Study Hub, chúng tôi kết hợp công nghệ hiện đại, phương
                pháp giảng dạy tiên tiến và sự tận tâm của đội ngũ giảng viên để
                mang đến trải nghiệm học tập linh hoạt, cá nhân hóa và hiệu quả
                cho từng học viên.
              </p>
            </div>
            <button
              type="button"
              onClick={handleNavigateToCourse}
              className="inline-flex h-12 w-fit cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-primary-main px-[22px] py-[11px] text-[15px] font-bold leading-[26px] text-white transition-opacity hover:opacity-90"
            >
              Học ngay hôm nay
              <ArrowRight size={24} color="white" />
            </button>
          </div>

          <div className="relative h-[280px] w-full overflow-hidden rounded-2xl md:h-[426px] lg:flex-1">
            <Image
              src="/images/about/figma/how-we-work.png"
              alt="Chúng tôi làm việc thế nào"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 568px"
            />
            <div className="absolute inset-0 bg-black/20" />
          </div>
        </div>
      </section>

      <Feedback />
      <RegisterHome />
    </div>
  );
}

export default AboutPage;
