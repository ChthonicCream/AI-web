import React from "react";

export function CourseIntro() {
  return (
    <div className="flex w-full flex-col gap-4">
      <h2 className="font-heading max-w-[568px] text-[32px] font-extrabold leading-10 text-text-primary md:text-[48px] md:leading-[64px]">
        <span>Khóa Học Dành Cho </span>
        <span className="text-brand-gradient">Hành Trình AI Của Bạn.</span>
      </h2>
      <p className="max-w-[850px] text-base leading-6 text-text-primary md:text-xl md:leading-[30px]">
        Từ những dòng code Python đầu tiên đến xây dựng ứng dụng trí tuệ nhân
        tạo, khám phá các khóa học giúp bạn từng bước phát triển kỹ năng lập
        trình AI.
      </p>
    </div>
  );
}
