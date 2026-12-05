import "server-only";
import { cache } from "react";
import { MAJOR_TURKISH_CITIES, titleCaseSlug } from "./city";
import { coordinatesSchema, searchCities, type City } from "./open-meteo";

const SLUG_RE = /^[a-z0-9-]{1,80}$/;

/** URL'deki şehir adı ve koordinatlardan şehir bilgisini çözer. */
export const resolveCity = cache(async (slug: string, lat?: string, lon?: string): Promise<City | null> => {
  if (!SLUG_RE.test(slug)) return null;
  const major = MAJOR_TURKISH_CITIES.find((c) => c.slug === slug);
  const query = major?.name ?? slug.replace(/-/g, " ");
  const coords = coordinatesSchema.safeParse({ lat, lon });

  let results: City[] = [];
  try {
    results = await searchCities(query, 10);
  } catch {
    results = [];
  }

  if (coords.success) {
    const { lat: la, lon: lo } = coords.data;
    const nearest = results
      .map((c) => ({ c, d: Math.hypot(c.latitude - la, c.longitude - lo) }))
      .filter(({ d }) => d < 0.5)
      .sort((a, b) => a.d - b.d)[0]?.c;
    return {
      id: nearest?.id ?? 0,
      name: nearest?.name ?? major?.name ?? titleCaseSlug(slug),
      admin1: nearest?.admin1,
      country: nearest?.country,
      timezone: nearest?.timezone,
      latitude: la,
      longitude: lo,
    };
  }

  const best = results.find((c) => c.country === "Türkiye") ?? results[0];
  if (best) return best;
  if (major) return { id: 0, name: major.name, country: "Türkiye", latitude: major.latitude, longitude: major.longitude };
  return null;
});
