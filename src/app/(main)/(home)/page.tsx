import React from "react";
import "./index.css";
import { Banner } from "@/components/home/Banner";
import { CourseIntro } from "@/components/home/CourseIntro";
import { Explore } from "@/components/home/Explore";
import { Feedback } from "@/components/home/Feedback";
import CourseTabComponent from "@/components/courses/components/CourseTabComponent";
import { AboutsUs } from "@/components/home/AboutsUs";
import { Connect } from "@/components/home/Connect";
import { RegisterHome } from "@/components/home/RegisterHome";

function HomePage() {
  return (
    <div>
      <Banner />
      <AboutsUs />
      <section className="bg-white pb-20 pt-16 md:pb-40 md:pt-20">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col px-4 md:px-10">
          <CourseIntro />
          <CourseTabComponent />
        </div>
      </section>
      <Explore />
      <Connect />
      <Feedback />
      <RegisterHome />
    </div>
  );
}

export default HomePage;
