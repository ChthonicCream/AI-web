import React from "react";

const steps = [
  {
    number: "01",
    numberColor: "text-[rgba(3,169,244,0.24)]",
    title: "Khám phá khóa học",
    description:
      "Tìm kiếm và lựa chọn khóa học phù hợp với sở thích, trình độ và mục tiêu học tập của bạn.",
  },
  {
    number: "02",
    numberColor: "text-[rgba(244,67,54,0.24)]",
    title: "Bắt đầu học tập",
    description:
      "Tiếp cận bài giảng và tài liệu học tập được tổ chức theo từng chương, từng bài học với nội dung rõ ràng.",
  },
  {
    number: "03",
    numberColor: "text-[rgba(76,175,80,0.24)]",
    title: "Thực hành kiến thức",
    description:
      "Củng cố kỹ năng thông qua bài tập lập trình, thử nghiệm thuật toán và xây dựng các ứng dụng AI.",
  },
  {
    number: "04",
    numberColor: "text-[rgba(255,152,0,0.24)]",
    title: "Theo dõi tiến độ",
    description:
      "Quan sát quá trình học tập, hoàn thành các nội dung trong khóa học và tiếp tục phát triển kiến thức ở cấp độ cao hơn.",
  },
];

export function Explore() {
  return (
    <section className="bg-background-neutral py-20 md:py-40">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center gap-[60px] px-4 md:px-10">
        <div className="flex w-full flex-col items-center gap-6 text-center">
          <div className="home-section-label">HỌC TẬP NHƯ THẾ NÀO?</div>
          <div className="flex w-full flex-col items-center gap-2">
            <h2 className="font-heading text-[32px] font-extrabold leading-10 md:text-[48px] md:leading-[64px]">
              <span className="block text-text-primary">Hành Trình Học AI</span>
              <span className="block text-brand-gradient">Chỉ Với 4 Bước</span>
            </h2>
            <p className="max-w-[1000px] text-base leading-6 text-text-primary md:text-xl md:leading-[30px]">
              Dù bạn là người mới bắt đầu hay đã có kinh nghiệm lập trình, AI
              Study Hub giúp bạn định hướng quá trình học tập theo mục tiêu của
              mình.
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
