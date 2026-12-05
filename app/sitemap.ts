import type { MetadataRoute } from "next";
import { MAJOR_TURKISH_CITIES, cityPath } from "@/lib/city";
import { getSiteUrl } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    ...MAJOR_TURKISH_CITIES.map((c) => ({
      url: `${base}${cityPath(c)}`,
      changeFrequency: "hourly" as const,
      priority: 0.8,
    })),
  ];
}
