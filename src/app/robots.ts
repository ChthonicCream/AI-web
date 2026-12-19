import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/create-courses", "/api/", "/checkout", "/cart"],
      },
    ],
    sitemap: "https://ai-hub.ap.vn/sitemap.xml",
  };
}
