import { describe, expect, it } from "vitest";
import {
  computeDayParts,
  getTemperatureBand,
  recommendForDay,
  recommendForDayPart,
  recommendOutfit,
  remainingDayParts,
  type OutfitInput,
  type OutfitPreferences,
} from "@/lib/outfit";
import type { DailyPoint, HourlyPoint } from "@/lib/open-meteo";

const calm: Omit<OutfitInput, "feelsLike" | "temperature"> = {
  precipitationProbability: 0,
  precipitation: 0,
  windSpeed: 5,
  uvIndex: 0,
  humidity: 50,
  isDay: true,
  weatherCode: 0,
};

const at = (feelsLike: number, extra: Partial<OutfitInput> = {}, prefs?: OutfitPreferences) =>
  recommendOutfit({ ...calm, feelsLike, temperature: feelsLike, ...extra }, prefs);

const allText = (o: ReturnType<typeof at>) =>
  [o.layers.top, o.layers.bottom, o.layers.outer ?? "", o.layers.shoes, ...o.layers.accessories]
    .join(" | ")
    .toLocaleLowerCase("tr");

describe("sıcaklık bantları", () => {
  it.each([
    [35, "hot"],
    [30, "hot"],
    [29.9, "warm"],
    [24, "warm"],
    [23.9, "mild"],
    [18, "mild"],
    [17.9, "cool"],
    [13, "cool"],
    [12.9, "cold"],
    [8, "cold"],
    [7.9, "very-cold"],
    [3, "very-cold"],
    [2.9, "freezing"],
    [-10, "freezing"],
  ])("%s°C → %s", (feels, band) => {
    expect(getTemperatureBand(feels).id).toBe(band);
    expect(at(feels).bandId).toBe(band);
  });

  it("30°C+ için tişört, şort ve güneş gözlüğü önerir", () => {
    const o = at(32);
    expect(o.layers.top).toContain("Tişört");
    expect(o.layers.bottom.toLocaleLowerCase("tr")).toContain("şort");
    expect(o.layers.outer).toBeNull();
    expect(o.layers.accessories).toContain("Güneş gözlüğü");
  });

  it("13–17°C için hafif ceket önerir", () => {
    const o = at(15);
    expect(o.layers.outer).toContain("Hafif ceket");
    expect(o.layers.top).toContain("Uzun kollu");
  });

  it("8–12°C için mont ve ince atkı önerir", () => {
    const o = at(10);
    expect(o.layers.outer).toContain("Mont");
    expect(o.layers.accessories).toContain("İnce atkı");
  });

  it("3°C altı için kalın mont, bere ve eldiven önerir", () => {
    const o = at(0);
    expect(o.layers.outer?.toLocaleLowerCase("tr")).toContain("şişme mont");
    expect(o.layers.shoes).toBe("Su geçirmez bot");
    expect(o.layers.accessories).toEqual(expect.arrayContaining(["Atkı", "Bere", "Eldiven"]));
  });

  it("etek gibi parçaları 'veya' ile alternatif olarak sunar", () => {
    expect(at(31).layers.bottom).toBe("Şort, etek veya keten pantolon");
  });
});

describe("kişisel tercihler", () => {
  it("'Çabuk üşürüm' eşikleri +3°C kaydırır (bir kademe kalın)", () => {
    expect(getTemperatureBand(14, "normal").id).toBe("cool");
    expect(getTemperatureBand(14, "cold").id).toBe("cold");
    expect(getTemperatureBand(16, "cold").id).toBe("cool");
    expect(getTemperatureBand(15.9, "cold").id).toBe("cold");
    expect(at(14, {}, { sensitivity: "cold", activity: "daily" }).layers.outer).toContain("Mont");
  });

  it("'Çabuk ısınırım' eşikleri –3°C kaydırır", () => {
    expect(getTemperatureBand(10, "warm").id).toBe("cool");
    expect(getTemperatureBand(4.9, "warm").id).toBe("very-cold");
    expect(getTemperatureBand(5, "warm").id).toBe("cold");
    expect(getTemperatureBand(-0.1, "warm").id).toBe("freezing");
    expect(getTemperatureBand(0, "warm").id).toBe("very-cold");
  });

  it("spor aktivitesinde kot ve kaban yerine spor parçaları önerir", () => {
    for (const feels of [-5, 5, 10, 15, 20, 26, 32]) {
      const o = at(feels, {}, { sensitivity: "normal", activity: "sport" });
      const text = allText(o);
      expect(text).not.toMatch(/\bkot\b/);
      expect(text).not.toContain("kaban");
      expect(text).not.toContain("sandalet");
    }
    const mild = at(15, {}, { sensitivity: "normal", activity: "sport" });
    expect(mild.layers.bottom.toLocaleLowerCase("tr")).toContain("eşofman");
  });

  it("iş/okul seçiliyse terlik, atlet ve şort önermez", () => {
    for (const feels of [26, 32]) {
      const o = at(feels, {}, { sensitivity: "normal", activity: "work" });
      const text = allText(o);
      expect(text).not.toContain("terlik");
      expect(text).not.toContain("atlet");
      expect(text).not.toMatch(/\bşort\b/);
    }
  });

  it("akşam dışarı seçiliyse terlik önermez ve gömlek alternatifi ekler", () => {
    const o = at(31, {}, { sensitivity: "normal", activity: "evening" });
    expect(allText(o)).not.toContain("terlik");
    expect(o.layers.top.toLocaleLowerCase("tr")).toContain("gömlek");
  });
});

describe("ek kurallar", () => {
  it("%40 yağış olasılığında şemsiye önerir", () => {
    expect(at(20, { precipitationProbability: 40 }).layers.accessories).toContain("Şemsiye");
    expect(at(20, { precipitationProbability: 39 }).layers.accessories).not.toContain("Şemsiye");
    expect(at(20, { precipitation: 0.3 }).layers.accessories).toContain("Şemsiye");
  });

  it("%70 yağışta su geçirmez mont ve ayakkabı önerir", () => {
    const o = at(20, { precipitationProbability: 75 });
    expect(o.layers.outer?.toLocaleLowerCase("tr")).toContain("yağmurluk");
    expect(o.layers.shoes).toBe("Su geçirmez ayakkabı");
    expect(o.warnings.some((w) => w.includes("Yoğun yağış"))).toBe(true);
  });

  it("yağmur + rüzgarda şemsiye yerine kapüşonlu yağmurluk önerir", () => {
    const o = at(15, { precipitationProbability: 50, precipitation: 0.5, windSpeed: 35, weatherCode: 61 });
    expect(o.layers.accessories).not.toContain("Şemsiye");
    expect(o.layers.outer).toBe("Kapüşonlu yağmurluk");
    expect(o.tips.some((t) => t.includes("şemsiye işe yaramaz"))).toBe(true);
  });

  it("karda su geçirmez bot, eldiven ve kaygan zemin uyarısı verir", () => {
    const o = at(-2, { snowfall: 1.2, weatherCode: 73, precipitationProbability: 80, precipitation: 3 });
    expect(o.layers.shoes).toBe("Su geçirmez bot");
    expect(o.layers.accessories).toEqual(expect.arrayContaining(["Eldiven", "Kalın çorap"]));
    expect(o.layers.accessories).not.toContain("Şemsiye");
    expect(o.warnings.some((w) => w.includes("kaygan"))).toBe(true);
  });

  it("30 km/s rüzgarda rüzgar geçirmez katman, 50 km/s'de kırmızı uyarı verir", () => {
    expect(at(25, { windSpeed: 32 }).layers.outer).toBe("Rüzgar geçirmez ince ceket");
    const strong = at(15, { windSpeed: 55 });
    expect(strong.tips).toContain("Dış katmanın rüzgar geçirmez olsun.");
    expect(strong.critical.some((w) => w.includes("çok rüzgarlı"))).toBe(true);
  });

  it("UV ≥ 3'te güneş kremi, ≥ 6'da şapka + gözlük ve gölge uyarısı", () => {
    const mid = at(20, { uvIndex: 4 });
    expect(mid.layers.accessories).toContain("Güneş kremi");
    expect(mid.layers.accessories).not.toContain("Şapka");
    const high = at(20, { uvIndex: 7 });
    expect(high.layers.accessories).toEqual(expect.arrayContaining(["Güneş kremi", "Şapka", "Güneş gözlüğü"]));
    expect(high.warnings.some((w) => w.includes("gölgede"))).toBe(true);
    expect(at(20, { uvIndex: 2.9 }).layers.accessories).not.toContain("Güneş kremi");
  });

  it("gün içi fark ≥ 10°C ise katmanlı giyin uyarısı verir", () => {
    const o = at(26, { dailyRange: 12 });
    expect(o.warnings).toContain("Katmanlı giyin, gün içinde sıcaklık çok değişiyor.");
    expect(o.layers.outer).toBe("Çıkarılabilir ince hırka");
    expect(at(26, { dailyRange: 9 }).warnings).toHaveLength(0);
  });

  it("yüksek nem ve sıcakta nefes alan kumaş önerir", () => {
    expect(at(28, { humidity: 80 }).tips.some((t) => t.includes("keten"))).toBe(true);
    expect(at(22, { humidity: 80 }).tips.some((t) => t.includes("keten"))).toBe(false);
  });

  it("sisde açık renk kıyafet önerir", () => {
    expect(at(10, { weatherCode: 45 }).tips.some((t) => t.includes("açık renk"))).toBe(true);
    expect(at(10, { weatherCode: 48 }).tips.some((t) => t.includes("açık renk"))).toBe(true);
  });

  it("fırtınada dışarıda kalma uyarısı verir", () => {
    const o = at(20, { weatherCode: 95, precipitationProbability: 80 });
    expect(o.critical.some((w) => w.includes("dışarıda uzun süre kalma"))).toBe(true);
  });

  it("samimi bir özet cümlesi üretir", () => {
    expect(at(15, { timeWord: "sabah" }).summary).toBe("Serin bir sabah; uzun kollu ve hafif ceket ile çık.");
    expect(at(20, { precipitationProbability: 50 }).summary).toMatch(/Şemsiyeni unutma\.$/);
  });
});

describe("gün bölümleri", () => {
  const date = "2026-12-05";
  const hourly: HourlyPoint[] = Array.from({ length: 48 }, (_, i) => {
    const day = i < 24 ? "2026-12-05" : "2026-12-06";
    const h = i % 24;
    const feels = h <= 11 ? 6 : h <= 17 ? 16 : 10;
    return {
      time: `${day}T${String(h).padStart(2, "0")}:00`,
      temperature: feels + 1,
      apparentTemperature: feels + (h % 2 === 0 ? 1 : -1),
      precipitationProbability: h === 15 ? 60 : 10,
      precipitation: 0,
      weatherCode: h === 20 ? 3 : 1,
      windSpeed: 10,
      uvIndex: h === 13 ? 4 : 0,
    };
  });

  const daily: DailyPoint = {
    date,
    weatherCode: 3,
    temperatureMax: 17,
    temperatureMin: 5,
    apparentMax: 17,
    apparentMin: 5,
    precipitationProbabilityMax: 60,
    precipitationSum: 0,
    uvIndexMax: 4,
    sunrise: `${date}T07:30`,
    sunset: `${date}T17:00`,
    windSpeedMax: 12,
  };

  it("sabah/öğle/akşam saatlerini doğru gruplar", () => {
    const parts = computeDayParts(hourly, date);
    expect(parts.map((p) => p.id)).toEqual(["morning", "noon", "evening"]);
    const [morning, noon, evening] = parts;
    // Sabah 07–11 (5 saat): 6±1 → ortalama 6.2 (07,09,11 -1; 08,10 +1)
    expect(morning!.feelsLike).toBeCloseTo((5 + 7 + 5 + 7 + 5) / 5);
    expect(noon!.feelsLike).toBeCloseTo((17 + 15 + 17 + 15 + 17 + 15) / 6);
    expect(noon!.precipitationProbability).toBe(60);
    expect(noon!.uvIndex).toBe(4);
    expect(evening!.weatherCode).toBe(3);
    expect(morning!.precipitationProbability).toBe(10);
  });

  it("bölümler farklı kombinler önerir", () => {
    const parts = computeDayParts(hourly, date);
    const outfits = parts.map((p) => recommendForDayPart(p));
    expect(outfits.map((o) => o.bandId)).toEqual(["very-cold", "cool", "cold"]);
    expect(outfits[0]!.summary.startsWith("Çok soğuk bir sabah")).toBe(true);
  });

  it("tüm gün kombini en soğuk bölüme göre ve çıkarılabilir katman notuyla gelir", () => {
    const parts = computeDayParts(hourly, date);
    const o = recommendForDay(parts, undefined, { daily })!;
    expect(o.bandId).toBe("very-cold");
    expect(o.layers.accessories).toContain("Şemsiye");
    expect(o.summary).toContain("dış katmanı çıkarabilirsin");
    expect(o.warnings).toContain("Katmanlı giyin, gün içinde sıcaklık çok değişiyor.");
  });

  it("saatlik veri yoksa günlük veriden kombin üretir", () => {
    const o = recommendForDay([], undefined, { daily: { ...daily, apparentMax: 30, apparentMin: 22 } })!;
    expect(o.bandId).toBe("warm");
    expect(recommendForDay([], undefined, {})).toBeNull();
  });

  it("bugünün geçmiş bölümlerini atlar", () => {
    const parts = computeDayParts(hourly, date);
    expect(remainingDayParts(parts, `${date}T13:15`).map((p) => p.id)).toEqual(["noon", "evening"]);
    expect(remainingDayParts(parts, `${date}T23:59`).map((p) => p.id)).toEqual(["evening"]);
    expect(remainingDayParts(parts, `${date}T06:00`)).toHaveLength(3);
  });
});
