import React from "react";
import type { Metadata } from "next";
import { Public_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "ckeditor5/ckeditor5.css";
import "@smastrom/react-rating/style.css";
import QueryProvider from "@/context/QueryBuilder";
import { AuthProvider } from "@/context/AuthProvider";
import { Toaster } from "react-hot-toast";
import { GoogleOAuthProvider } from "@react-oauth/google";

const publicSans = Public_Sans({
  subsets: ["latin", "vietnamese"],
  variable: "--font-public-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ai-hub.ap.vn"),
  title: {
    default: "AI Study Hub — Bilingual AI & Programming LMS",
    template: "%s | AI Study Hub",
  },
  description:
    "Nền tảng học AI, Python, Machine Learning, Prompt Engineering và LLM Engineering song ngữ Việt - Anh với sơ đồ trực quan, quiz tương tác và thực hành trực tiếp trên trình duyệt.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    alternateLocale: ["en_US"],
    url: "https://ai-hub.ap.vn",
    siteName: "AI Study Hub",
    title: "AI Study Hub — Master AI & Programming (VI / EN)",
    description:
      "21+ interactive AI, Python, ML, and LLM Engineering courses in Vietnamese & English with visual diagrams, quizzes, and hands-on browser labs.",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Study Hub — Bilingual AI & Programming LMS",
    description:
      "Master AI, Python, Data Science, Prompt Engineering, and LLM Apps in Vietnamese & English.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${publicSans.variable} ${spaceGrotesk.variable}`}>
      <body className="flex flex-col min-h-screen font-sans">
        <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""}>
          <QueryProvider>
            <AuthProvider>{children}</AuthProvider>
            <Toaster
              position="top-center"
              toastOptions={{ duration: 5000, removeDelay: 1000 }}
            />
          </QueryProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
