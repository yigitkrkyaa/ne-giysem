import {
  DAY_PARTS,
  OUTFIT_RULES,
  SENSITIVITY_OPTIONS,
  TEMPERATURE_BANDS,
  type Activity,
  type DayPartId,
  type LayerSet,
  type Sensitivity,
  type TemperatureBand,
} from "./outfit-rules";
import type { DailyPoint, HourlyPoint } from "./open-meteo";
import { isFog, isRain, isSnow, isThunderstorm } from "./weather-codes";

export interface OutfitPreferences {
  sensitivity: Sensitivity;
  activity: Activity;
}

export const DEFAULT_OUTFIT_PREFERENCES: OutfitPreferences = {
  sensitivity: "normal",
  activity: "daily",
};

export interface OutfitInput {
  feelsLike: number;
  temperature: number;
  precipitationProbability: number;
  precipitation: number;
  snowfall?: number;
  windSpeed: number;
  windGusts?: number;
  uvIndex: number;
  humidity?: number;
  isDay: boolean;
  weatherCode: number;
  /** Günlük en yüksek – en düşük sıcaklık farkı (°C). */
  dailyRange?: number;
  /** Özet cümlede kullanılan zaman: "sabah", "öğlen", "akşam", "gün"... */
  timeWord?: string;
}

export interface OutfitLayers {
  top: string;
  bottom: string;
  outer: string | null;
  shoes: string;
  accessories: string[];
}

export interface Outfit {
  summary: string;
  layers: OutfitLayers;
  warnings: string[];
  tips: string[];
  /** warnings içindeki ciddi (kırmızı gösterilecek) uyarılar. */
  critical: string[];
  bandId: string;
}

// ---------- Yardımcılar ----------

const capitalize = (s: string) => (s ? s.charAt(0).toLocaleUpperCase("tr") + s.slice(1) : s);

export function joinAlternatives(items: readonly string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return capitalize(items[0]!);
  return capitalize(`${items.slice(0, -1).join(", ")} veya ${items.at(-1)}`);
}

const unique = (items: string[]) => [...new Set(items)];
const round = (n: number) => Math.round(n);

export function sensitivityShift(sensitivity: Sensitivity): number {
  return SENSITIVITY_OPTIONS[sensitivity].shift;
}

/** Tercihe göre kaydırılmış eşiklerle sıcaklık bandını bulur. */
export function getTemperatureBand(feelsLike: number, sensitivity: Sensitivity = "normal"): TemperatureBand {
  const effective = feelsLike - sensitivityShift(sensitivity);
  return TEMPERATURE_BANDS.find((b) => effective >= b.min) ?? TEMPERATURE_BANDS.at(-1)!;
}

const bandIndex = (band: TemperatureBand) => TEMPERATURE_BANDS.indexOf(band);

function baseLayers(band: TemperatureBand, activity: Activity): LayerSet {
  const layers: LayerSet = {
    top: [...band.top],
    bottom: [...band.bottom],
    outer: [...band.outer],
    shoes: [...band.shoes],
    accessories: [...band.accessories],
  };
  if (activity === "sport") {
    for (const [slot, items] of Object.entries(band.sport) as [keyof LayerSet, string[]][]) {
      layers[slot] = [...items];
    }
  }
  const excluded = OUTFIT_RULES.excludedByActivity[activity];
  if (excluded) {
    for (const slot of ["top", "bottom", "shoes"] as const) {
      const filtered = layers[slot].filter((item) => !excluded.includes(item));
      if (filtered.length > 0) layers[slot] = filtered;
    }
  }
  if (activity === "evening" && band.min >= 13 && !layers.top.includes("gömlek") && !layers.top.includes("ince gömlek")) {
    layers.top.push("gömlek");
  }
  return layers;
}

// ---------- Ana fonksiyon ----------

export function recommendOutfit(
  input: OutfitInput,
  prefs: OutfitPreferences = DEFAULT_OUTFIT_PREFERENCES,
): Outfit {
  const rules = OUTFIT_RULES;
  const band = getTemperatureBand(input.feelsLike, prefs.sensitivity);
  const layers = baseLayers(band, prefs.activity);
  const warnings: string[] = [];
  const critical: string[] = [];
  const tips: string[] = [];
  const lightOuter = band.min >= rules.lightOuterMinBand;
  const prob = round(input.precipitationProbability);

  const snowy = (input.snowfall ?? 0) > 0 || isSnow(input.weatherCode);
  const rainy =
    !snowy &&
    (input.precipitationProbability >= rules.rain.umbrellaProbability ||
      input.precipitation > rules.rain.umbrellaPrecipitation ||
      isRain(input.weatherCode));
  const heavyRain =
    rainy &&
    (input.precipitationProbability >= rules.rain.heavyProbability ||
      input.precipitation > rules.rain.heavyPrecipitation);
  const windy = input.windSpeed >= rules.wind.windproof;
  const storm = isThunderstorm(input.weatherCode);

  // Yağmur
  if (rainy && windy) {
    layers.outer = lightOuter ? ["kapüşonlu yağmurluk"] : unique(["su geçirmez, kapüşonlu mont", ...layers.outer]);
    tips.push("Rüzgarda şemsiye işe yaramaz; kapüşonlu bir yağmurluk seni daha iyi korur.");
  } else if (rainy) {
    layers.accessories.push("şemsiye");
    if (heavyRain) {
      layers.outer = lightOuter ? ["su geçirmez mont", "yağmurluk"] : unique(["su geçirmez mont", ...layers.outer]);
    }
  }
  if (heavyRain) {
    layers.shoes = layers.shoes.some((s) => s.includes("bot")) ? ["su geçirmez bot"] : ["su geçirmez ayakkabı"];
    warnings.push(`Yoğun yağış bekleniyor (%${prob}); ıslanmamak için su geçirmez parçalar seç.`);
  } else if (rainy && !windy) {
    tips.push(`Yağmur ihtimali var (%${prob}); şemsiyeni yanına al.`);
  }

  // Kar
  if (snowy) {
    layers.shoes = ["su geçirmez bot"];
    layers.accessories.push("eldiven", "kalın çorap");
    warnings.push("Kar yağışı var; zemin kaygan olabilir, dikkatli yürü.");
  }

  // Rüzgar
  if (windy && !rainy) {
    if (layers.outer.length === 0) layers.outer = ["rüzgar geçirmez ince ceket"];
    else tips.push("Dış katmanın rüzgar geçirmez olsun.");
  }
  if (input.windSpeed >= rules.wind.dangerous) {
    const msg = `Bugün çok rüzgarlı (${round(input.windSpeed)} km/s), dikkatli ol.`;
    warnings.push(msg);
    critical.push(msg);
  }

  // UV
  if (input.uvIndex >= rules.uv.sunscreen) layers.accessories.push("güneş kremi");
  if (input.uvIndex >= rules.uv.high) {
    layers.accessories.push("şapka", "güneş gözlüğü");
    warnings.push(`UV indeksi çok yüksek (${round(input.uvIndex)}); 11:00–16:00 arası gölgede kalmaya çalış.`);
  }

  // Gün içi sıcaklık farkı
  if ((input.dailyRange ?? 0) >= rules.dailyRangeForLayering) {
    warnings.push("Katmanlı giyin, gün içinde sıcaklık çok değişiyor.");
    if (layers.outer.length === 0) layers.outer = ["çıkarılabilir ince hırka"];
    tips.push("Kolayca çıkarıp çantana koyabileceğin bir katman (hırka veya ince ceket) seç.");
  }

  // Nem
  if ((input.humidity ?? 0) >= rules.humidity.humid && input.temperature >= rules.humidity.minTemperature) {
    tips.push("Hava nemli; pamuk veya keten gibi nefes alan kumaşlar seç.");
  }

  // Sis
  if (isFog(input.weatherCode)) {
    tips.push("Sis var; görünür olmak için açık renk veya yansıtıcı detaylı kıyafet tercih et.");
  }

  // Fırtına
  if (storm) {
    const msg = "Gök gürültülü fırtına bekleniyor; mümkünse dışarıda uzun süre kalma.";
    warnings.push(msg);
    critical.push(msg);
  }

  if (prefs.activity === "sport" && !input.isDay) {
    tips.push("Karanlıkta spor yapacaksan yansıtıcı detaylı kıyafet giy.");
  }
  if (prefs.activity === "evening" && band.min >= 13) {
    tips.push("Akşam hava serinleyebilir; yanına ince bir katman al.");
  }

  const outerFirst = layers.outer[0];
  const mainItems = [layers.top[0], outerFirst ?? layers.bottom[0]].filter(Boolean).join(" ve ");
  let summary = `${capitalize(band.adjective)} bir ${input.timeWord ?? "gün"}; ${mainItems} ile çık.`;
  if (storm) summary += " Mümkünse dışarıda fazla kalma.";
  else if (snowy) summary += " Karda kaymamaya dikkat et.";
  else if (rainy && windy) summary += " Kapüşonlu yağmurluğunu unutma.";
  else if (rainy) summary += " Şemsiyeni unutma.";

  return {
    summary,
    layers: {
      top: joinAlternatives(layers.top),
      bottom: joinAlternatives(layers.bottom),
      outer: layers.outer.length > 0 ? joinAlternatives(layers.outer) : null,
      shoes: joinAlternatives(layers.shoes),
      accessories: unique(layers.accessories).map(capitalize),
    },
    warnings: unique(warnings),
    tips: unique(tips),
    critical: unique(critical),
    bandId: band.id,
  };
}

// ---------- Gün bölümleri ----------

export interface DayPartSummary {
  id: DayPartId;
  label: string;
  word: string;
  startHour: number;
  endHour: number;
  feelsLike: number;
  temperature: number;
  precipitationProbability: number;
  precipitation: number;
  windSpeed: number;
  uvIndex: number;
  weatherCode: number;
}

const hourOf = (time: string) => Number(time.slice(11, 13));
const dateOf = (time: string) => time.slice(0, 10);
const avg = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

/** En kötü hava kodu: WMO kodları kabaca şiddete göre artar. */
export const worstWeatherCode = (codes: number[]) => Math.max(...codes);

export function computeDayParts(hourly: readonly HourlyPoint[], date: string): DayPartSummary[] {
  const parts: DayPartSummary[] = [];
  for (const part of DAY_PARTS) {
    const points = hourly.filter((p) => {
      if (dateOf(p.time) !== date) return false;
      const h = hourOf(p.time);
      return h >= part.startHour && h <= part.endHour;
    });
    if (points.length === 0) continue;
    parts.push({
      ...part,
      feelsLike: avg(points.map((p) => p.apparentTemperature)),
      temperature: avg(points.map((p) => p.temperature)),
      precipitationProbability: Math.max(...points.map((p) => p.precipitationProbability)),
      precipitation: points.reduce((sum, p) => sum + p.precipitation, 0),
      windSpeed: Math.max(...points.map((p) => p.windSpeed)),
      uvIndex: Math.max(...points.map((p) => p.uvIndex)),
      weatherCode: worstWeatherCode(points.map((p) => p.weatherCode)),
    });
  }
  return parts;
}

export interface DayContext {
  daily?: DailyPoint;
  humidity?: number;
}

export function recommendForDayPart(
  part: DayPartSummary,
  prefs: OutfitPreferences = DEFAULT_OUTFIT_PREFERENCES,
  ctx: DayContext = {},
): Outfit {
  return recommendOutfit(
    {
      feelsLike: part.feelsLike,
      temperature: part.temperature,
      precipitationProbability: part.precipitationProbability,
      precipitation: part.precipitation,
      windSpeed: part.windSpeed,
      uvIndex: part.uvIndex,
      humidity: ctx.humidity,
      isDay: part.id !== "evening",
      weatherCode: part.weatherCode,
      timeWord: part.word,
    },
    prefs,
  );
}

/**
 * Tüm gün için tek kombin: en soğuk bölüme göre temel kombin,
 * sıcak saatler için çıkarılabilir katman notu.
 */
export function recommendForDay(
  parts: readonly DayPartSummary[],
  prefs: OutfitPreferences = DEFAULT_OUTFIT_PREFERENCES,
  ctx: DayContext = {},
): Outfit | null {
  const { daily } = ctx;
  const dailyRange = daily ? daily.temperatureMax - daily.temperatureMin : undefined;

  let input: OutfitInput;
  let warmestFeelsLike: number;

  if (parts.length > 0) {
    const coldest = parts.reduce((a, b) => (b.feelsLike < a.feelsLike ? b : a));
    const warmest = parts.reduce((a, b) => (b.feelsLike > a.feelsLike ? b : a));
    warmestFeelsLike = warmest.feelsLike;
    input = {
      feelsLike: coldest.feelsLike,
      temperature: Math.max(...parts.map((p) => p.temperature)),
      precipitationProbability: Math.max(...parts.map((p) => p.precipitationProbability)),
      precipitation: parts.reduce((s, p) => s + p.precipitation, 0),
      windSpeed: Math.max(...parts.map((p) => p.windSpeed)),
      uvIndex: Math.max(daily?.uvIndexMax ?? 0, ...parts.map((p) => p.uvIndex)),
      humidity: ctx.humidity,
      isDay: true,
      weatherCode: worstWeatherCode(parts.map((p) => p.weatherCode)),
      dailyRange,
      timeWord: "gün",
    };
  } else if (daily) {
    warmestFeelsLike = daily.apparentMax;
    input = {
      feelsLike: (daily.apparentMax + daily.apparentMin) / 2,
      temperature: daily.temperatureMax,
      precipitationProbability: daily.precipitationProbabilityMax,
      precipitation: daily.precipitationSum,
      windSpeed: daily.windSpeedMax,
      uvIndex: daily.uvIndexMax,
      humidity: ctx.humidity,
      isDay: true,
      weatherCode: daily.weatherCode,
      dailyRange,
      timeWord: "gün",
    };
  } else {
    return null;
  }

  const outfit = recommendOutfit(input, prefs);
  const baseBand = getTemperatureBand(input.feelsLike, prefs.sensitivity);
  const warmBand = getTemperatureBand(warmestFeelsLike, prefs.sensitivity);
  if (outfit.layers.outer && bandIndex(warmBand) < bandIndex(baseBand)) {
    outfit.summary += " Hava ısınınca dış katmanı çıkarabilirsin.";
    outfit.tips.unshift(
      `Günün sıcak saatlerinde ${outfit.layers.outer.toLocaleLowerCase("tr")} fazla gelebilir; çıkarılabilir olsun.`,
    );
  }
  return outfit;
}

/** Bugünün henüz bitmemiş bölümleri (hepsi geçtiyse tüm bölümler). */
export function remainingDayParts(parts: readonly DayPartSummary[], currentTime: string): DayPartSummary[] {
  const hour = hourOf(currentTime);
  const remaining = parts.filter((p) => p.endHour >= hour);
  return remaining.length > 0 ? remaining : [...parts];
}
