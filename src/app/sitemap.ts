import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = "https://ai-hub.ap.vn";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/course`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/instructors`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const apiBase = (
    process.env.NEXT_PUBLIC_API_URL || "https://api.ai-hub.ap.vn"
  ).replace(/\/$/, "");

  try {
    const res = await fetch(`${apiBase}/courses?limit=100`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: Array<{ slug: string }> };
      const courseRoutes: MetadataRoute.Sitemap = (json.data || []).map((c) => ({
        url: `${siteUrl}/course/${c.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      }));
      return [...staticRoutes, ...courseRoutes];
    }
  } catch {
    // Fallback to static routes when API is unreachable at build time
  }

  return staticRoutes;
}
