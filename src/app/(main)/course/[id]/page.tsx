import React from "react";
import type { Metadata } from "next";
import CourseDetailClient from "./CourseDetailClient";

const SITE_URL = "https://ai-hub.ap.vn";

async function fetchCourse(slug: string) {
  const apiBase = (
    process.env.NEXT_PUBLIC_API_URL || "https://api.ai-hub.ap.vn"
  ).replace(/\/$/, "");
  try {
    const res = await fetch(`${apiBase}/courses/slug/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return (await res.json()) as any;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const course = await fetchCourse(id);
  if (!course) {
    return {
      title: "Course Detail",
      description: "Explore AI, Python, and LLM engineering courses on AI Study Hub.",
    };
  }
  const title = course.title || "AI Study Hub Course";
  const description =
    course.shortDescription ||
    "Interactive AI & programming course with quizzes and hands-on browser labs.";
  const imageUrl = course.thumbnail
    ? course.thumbnail.startsWith("http")
      ? course.thumbnail
      : `${SITE_URL}${course.thumbnail.startsWith("/") ? "" : "/"}${course.thumbnail}`
    : undefined;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      url: `${SITE_URL}/course/${id}`,
      title,
      description,
      ...(imageUrl ? { images: [{ url: imageUrl, alt: title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const course = await fetchCourse(id);

  const jsonLd = course
    ? {
        "@context": "https://schema.org",
        "@type": "Course",
        name: course.title,
        description: course.shortDescription || course.title,
        url: `${SITE_URL}/course/${course.slug || id}`,
        inLanguage:
          course.language === "en"
            ? "en"
            : course.language === "bilingual"
              ? ["vi", "en"]
              : "vi",
        provider: {
          "@type": "Organization",
          name: "AI Study Hub",
          url: SITE_URL,
        },
        offers: {
          "@type": "Offer",
          price: course.isFree
            ? 0
            : Number(course.discountedPrice ?? course.regularPrice ?? 0),
          priceCurrency: "VND",
          availability: "https://schema.org/InStock",
        },
        ...(course.ratingCnt > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: Number(course.ratingAvg || 5),
                ratingCount: Number(course.ratingCnt),
              },
            }
          : {}),
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <CourseDetailClient />
    </>
  );
}
