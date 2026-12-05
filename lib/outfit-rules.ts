/**
 * Kıyafet öneri motorunun tüm eşikleri ve parça listeleri.
 * Parçalar küçük harfle yazılır; motor biçimlendirirken ilk harfi büyütür.
 * top/bottom/outer/shoes listeleri alternatiflerdir ("veya" ile birleşir),
 * accessories listesi ise birlikte önerilir.
 */

export type LayerSlot = "top" | "bottom" | "outer" | "shoes" | "accessories";
export type LayerSet = Record<LayerSlot, string[]>;

export interface TemperatureBand extends LayerSet {
  id: string;
  /** Bu bandın alt sınırı (°C, hissedilen). Bant [min, bir üst bandın min'i) aralığıdır. */
  min: number;
  adjective: string;
  sport: Partial<LayerSet>;
}

export const TEMPERATURE_BANDS: readonly TemperatureBand[] = [
  {
    id: "hot",
    min: 30,
    adjective: "çok sıcak",
    top: ["tişört", "atlet"],
    bottom: ["şort", "etek", "keten pantolon"],
    outer: [],
    shoes: ["sandalet", "terlik", "nefes alan spor ayakkabı"],
    accessories: ["şapka", "güneş gözlüğü"],
    sport: {
      top: ["nefes alan spor tişörtü", "atlet"],
      bottom: ["spor şortu"],
      shoes: ["nefes alan spor ayakkabı"],
      accessories: ["şapka", "güneş gözlüğü", "su şişesi"],
    },
  },
  {
    id: "warm",
    min: 24,
    adjective: "sıcak",
    top: ["tişört"],
    bottom: ["şort", "ince pantolon"],
    outer: [],
    shoes: ["spor ayakkabı", "sandalet"],
    accessories: ["güneş gözlüğü"],
    sport: {
      top: ["nefes alan spor tişörtü"],
      bottom: ["spor şortu", "ince eşofman altı"],
      shoes: ["spor ayakkabı"],
    },
  },
  {
    id: "mild",
    min: 18,
    adjective: "ılık",
    top: ["tişört", "ince gömlek"],
    bottom: ["kot", "pantolon"],
    outer: ["akşam için ince hırka"],
    shoes: ["spor ayakkabı"],
    accessories: [],
    sport: {
      top: ["spor tişörtü"],
      bottom: ["eşofman altı", "tayt", "spor şortu"],
      outer: ["akşam için ince rüzgarlık"],
      shoes: ["koşu veya yürüyüş ayakkabısı"],
    },
  },
  {
    id: "cool",
    min: 13,
    adjective: "serin",
    top: ["uzun kollu", "sweatshirt"],
    bottom: ["kot", "pantolon"],
    outer: ["hafif ceket", "kot ceket"],
    shoes: ["spor ayakkabı"],
    accessories: [],
    sport: {
      top: ["uzun kollu spor üstü"],
      bottom: ["eşofman altı", "tayt"],
      outer: ["ince rüzgarlık"],
      shoes: ["koşu veya yürüyüş ayakkabısı"],
    },
  },
  {
    id: "cold",
    min: 8,
    adjective: "soğuk",
    top: ["kazak", "sweatshirt"],
    bottom: ["kot", "kalın pantolon"],
    outer: ["mont", "trençkot"],
    shoes: ["bot", "kapalı ayakkabı"],
    accessories: ["ince atkı"],
    sport: {
      top: ["uzun kollu termal spor üstü"],
      bottom: ["eşofman altı", "tayt"],
      outer: ["rüzgarlık", "softshell ceket"],
      shoes: ["koşu veya yürüyüş ayakkabısı"],
      accessories: ["boyunluk"],
    },
  },
  {
    id: "very-cold",
    min: 3,
    adjective: "çok soğuk",
    top: ["kalın kazak", "termal içlik"],
    bottom: ["kalın pantolon"],
    outer: ["kaban", "şişme mont"],
    shoes: ["bot"],
    accessories: ["atkı", "bere"],
    sport: {
      top: ["termal spor içlik", "polar üst"],
      bottom: ["termal tayt", "kalın eşofman altı"],
      outer: ["softshell ceket", "hafif şişme yelek"],
      shoes: ["yürüyüş ayakkabısı"],
      accessories: ["bere", "ince eldiven"],
    },
  },
  {
    id: "freezing",
    min: Number.NEGATIVE_INFINITY,
    adjective: "dondurucu",
    top: ["termal içlik + kalın kazak"],
    bottom: ["kalın pantolon (gerekirse içlik)"],
    outer: ["kalın şişme mont", "kaban"],
    shoes: ["su geçirmez bot"],
    accessories: ["atkı", "bere", "eldiven"],
    sport: {
      top: ["termal spor içlik + polar üst"],
      bottom: ["termal tayt + eşofman altı"],
      outer: ["rüzgar geçirmez softshell mont"],
      shoes: ["su geçirmez yürüyüş ayakkabısı"],
      accessories: ["bere", "eldiven", "boyunluk"],
    },
  },
];

export type Sensitivity = "cold" | "normal" | "warm";
export type Activity = "daily" | "work" | "sport" | "evening";

export const SENSITIVITY_OPTIONS: Record<Sensitivity, { label: string; shift: number }> = {
  cold: { label: "Çabuk üşürüm", shift: 3 },
  normal: { label: "Normal", shift: 0 },
  warm: { label: "Çabuk ısınırım", shift: -3 },
};

export const ACTIVITY_OPTIONS: Record<Activity, { label: string; emoji: string }> = {
  daily: { label: "Günlük", emoji: "🚶" },
  work: { label: "İş/Okul", emoji: "💼" },
  sport: { label: "Spor/Yürüyüş", emoji: "🏃" },
  evening: { label: "Akşam dışarı", emoji: "🌆" },
};

export const OUTFIT_RULES = {
  rain: {
    umbrellaProbability: 40,
    umbrellaPrecipitation: 0.2,
    heavyProbability: 70,
    heavyPrecipitation: 2,
  },
  wind: { windproof: 30, dangerous: 50 },
  uv: { sunscreen: 3, high: 6 },
  dailyRangeForLayering: 10,
  humidity: { humid: 75, minTemperature: 25 },
  /** Dış katmanı "hafif" sayılan en düşük bant sınırı (yağmurlukla değiştirilebilir). */
  lightOuterMinBand: 13,
  excludedByActivity: {
    work: ["terlik", "atlet", "şort"],
    evening: ["terlik", "atlet"],
  } as Partial<Record<Activity, string[]>>,
} as const;

export type DayPartId = "morning" | "noon" | "evening";

export const DAY_PARTS: readonly { id: DayPartId; label: string; word: string; startHour: number; endHour: number }[] = [
  { id: "morning", label: "Sabah", word: "sabah", startHour: 7, endHour: 11 },
  { id: "noon", label: "Öğle", word: "öğlen", startHour: 12, endHour: 17 },
  { id: "evening", label: "Akşam", word: "akşam", startHour: 18, endHour: 23 },
];
