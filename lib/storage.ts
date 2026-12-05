import { z } from "zod";
import { citySchema, type City } from "./open-meteo";

export const MAX_FAVORITES = 5;

export const preferencesSchema = z.object({
  sensitivity: z.enum(["cold", "normal", "warm"]),
  activity: z.enum(["daily", "work", "sport", "evening"]),
  theme: z.enum(["light", "dark", "system"]),
});

export type Preferences = z.infer<typeof preferencesSchema>;

export const DEFAULT_PREFERENCES: Preferences = {
  sensitivity: "normal",
  activity: "daily",
  theme: "system",
};

const favoritesSchema = z.array(citySchema).max(MAX_FAVORITES);

export const STORAGE_KEYS = {
  preferences: "ne-giysem:tercihler",
  favorites: "ne-giysem:favoriler",
  lastCity: "ne-giysem:son-sehir",
} as const;

function safeStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

function read<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  const storage = safeStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (raw === null) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    safeStorage()?.setItem(key, JSON.stringify(value));
  } catch {
    // Depolama dolu veya kapalıysa sessizce geç.
  }
}

export function loadPreferences(): Preferences {
  return read(STORAGE_KEYS.preferences, preferencesSchema, DEFAULT_PREFERENCES);
}

export function savePreferences(prefs: Preferences): void {
  write(STORAGE_KEYS.preferences, prefs);
}

export function loadFavorites(): City[] {
  return read(STORAGE_KEYS.favorites, favoritesSchema, []);
}

export function saveFavorites(cities: City[]): void {
  write(STORAGE_KEYS.favorites, cities.slice(0, MAX_FAVORITES));
}

export function loadLastCity(): City | null {
  return read(STORAGE_KEYS.lastCity, citySchema.nullable(), null);
}

export function saveLastCity(city: City): void {
  write(STORAGE_KEYS.lastCity, city);
}

export function isSameCity(a: Pick<City, "latitude" | "longitude">, b: Pick<City, "latitude" | "longitude">): boolean {
  return Math.abs(a.latitude - b.latitude) < 0.01 && Math.abs(a.longitude - b.longitude) < 0.01;
}

const SESSION_KEY = "ne-giysem:oturum";

/** Bu sekmede siteye daha önce girildi mi? İlk girişte true döner ve işaretler. */
export function isFirstVisitInSession(): boolean {
  try {
    const first = window.sessionStorage.getItem(SESSION_KEY) !== "1";
    window.sessionStorage.setItem(SESSION_KEY, "1");
    return first;
  } catch {
    return false;
  }
}
