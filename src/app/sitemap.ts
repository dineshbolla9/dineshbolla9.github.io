import type { MetadataRoute } from "next";
import { SITE, products } from "@/lib/data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-20");
  return [
    { url: `${SITE}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/demos/`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    ...products.map((p) => ({ url: `${SITE}/projects/${p.repo}/`, lastModified, changeFrequency: "monthly" as const, priority: 0.9 })),
  ];
}
