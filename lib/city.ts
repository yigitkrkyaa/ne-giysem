import type { City } from "./open-meteo";

const TR_MAP: Record<string, string> = {
  ç: "c", ğ: "g", ı: "i", i: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u",
};

export function slugify(name: string): string {
  return (
    name
      .toLocaleLowerCase("tr")
      .replace(/[çğıiöşüâîû]/g, (ch) => TR_MAP[ch] ?? ch)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "sehir"
  );
}

export function formatCityLabel(city: Pick<City, "name" | "admin1" | "country">): string {
  return [city.name, city.admin1, city.country].filter(Boolean).join(", ");
}

export function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

export function cityPath(city: Pick<City, "name" | "latitude" | "longitude">): string {
  const params = new URLSearchParams({
    lat: roundCoord(city.latitude).toFixed(2),
    lon: roundCoord(city.longitude).toFixed(2),
  });
  return `/hava/${slugify(city.name)}?${params}`;
}

/** Türkçe bulunma eki: Ankara'da, İzmir'de, Kars'ta, Sinop'ta. */
export function locative(name: string): string {
  const lower = name.toLocaleLowerCase("tr");
  const vowels = lower.match(/[aeıioöuü]/g);
  const lastVowel = vowels?.[vowels.length - 1] ?? "e";
  const back = "aıou".includes(lastVowel);
  const lastChar = lower.at(-1) ?? "";
  const hard = "fstkçşhp".includes(lastChar);
  return `${name}'${hard ? "t" : "d"}${back ? "a" : "e"}`;
}

export function titleCaseSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toLocaleUpperCase("tr") + w.slice(1))
    .join(" ");
}

export interface MajorCity {
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
}

export const MAJOR_TURKISH_CITIES: MajorCity[] = [
  { slug: "istanbul", name: "İstanbul", latitude: 41.01, longitude: 28.95 },
  { slug: "ankara", name: "Ankara", latitude: 39.92, longitude: 32.85 },
  { slug: "izmir", name: "İzmir", latitude: 38.41, longitude: 27.14 },
  { slug: "bursa", name: "Bursa", latitude: 40.19, longitude: 29.06 },
  { slug: "antalya", name: "Antalya", latitude: 36.91, longitude: 30.7 },
  { slug: "adana", name: "Adana", latitude: 37.0, longitude: 35.32 },
  { slug: "konya", name: "Konya", latitude: 37.87, longitude: 32.48 },
  { slug: "gaziantep", name: "Gaziantep", latitude: 37.06, longitude: 37.38 },
  { slug: "sanliurfa", name: "Şanlıurfa", latitude: 37.17, longitude: 38.79 },
  { slug: "kocaeli", name: "Kocaeli", latitude: 40.77, longitude: 29.92 },
  { slug: "mersin", name: "Mersin", latitude: 36.81, longitude: 34.64 },
  { slug: "diyarbakir", name: "Diyarbakır", latitude: 37.91, longitude: 40.22 },
  { slug: "kayseri", name: "Kayseri", latitude: 38.73, longitude: 35.49 },
  { slug: "eskisehir", name: "Eskişehir", latitude: 39.78, longitude: 30.52 },
  { slug: "samsun", name: "Samsun", latitude: 41.29, longitude: 36.33 },
  { slug: "trabzon", name: "Trabzon", latitude: 41.0, longitude: 39.72 },
  { slug: "erzurum", name: "Erzurum", latitude: 39.91, longitude: 41.28 },
  { slug: "van", name: "Van", latitude: 38.49, longitude: 43.38 },
  { slug: "malatya", name: "Malatya", latitude: 38.36, longitude: 38.31 },
  { slug: "denizli", name: "Denizli", latitude: 37.77, longitude: 29.09 },
];
