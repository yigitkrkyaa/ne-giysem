import { describe, expect, it } from "vitest";
import {
  WeatherServiceError,
  buildForecastUrl,
  buildGeocodeUrl,
  coordinatesSchema,
  geocodeQuerySchema,
  parseForecastResponse,
  parseGeocodeResponse,
} from "@/lib/open-meteo";

const hours = (n: number) =>
  Array.from({ length: n }, (_, i) => `2026-12-${String(5 + Math.floor(i / 24)).padStart(2, "0")}T${String(i % 24).padStart(2, "0")}:00`);
const fill = <T,>(n: number, v: T) => Array.from({ length: n }, () => v);

function sampleForecast(hourCount = 168) {
  const days = ["2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"];
  return {
    latitude: 39.9,
    longitude: 32.85,
    timezone: "Europe/Istanbul",
    current: {
      time: "2026-12-05T23:45",
      interval: 900,
      temperature_2m: 0.9,
      apparent_temperature: -1.9,
      relative_humidity_2m: 81,
      precipitation: 0,
      rain: 0,
      snowfall: 0,
      weather_code: 3,
      wind_speed_10m: 2.2,
      wind_gusts_10m: 4,
      is_day: 0,
    },
    hourly: {
      time: hours(hourCount),
      temperature_2m: fill(hourCount, 5),
      apparent_temperature: fill(hourCount, 3),
      precipitation_probability: fill(hourCount, null),
      precipitation: fill(hourCount, 0.1),
      weather_code: fill(hourCount, 2),
      wind_speed_10m: fill(hourCount, 8),
      uv_index: fill(hourCount, 1.5),
    },
    daily: {
      time: days,
      weather_code: fill(7, 61),
      temperature_2m_max: fill(7, 9),
      temperature_2m_min: fill(7, -1),
      apparent_temperature_max: fill(7, 7),
      apparent_temperature_min: fill(7, -4),
      precipitation_probability_max: fill(7, 55),
      precipitation_sum: fill(7, 1.2),
      uv_index_max: fill(7, 2.1),
      sunrise: days.map((d) => `${d}T07:25`),
      sunset: days.map((d) => `${d}T16:45`),
      wind_speed_10m_max: fill(7, 14),
    },
  };
}

describe("parseForecastResponse", () => {
  it("örnek yanıtı sadeleştirir", () => {
    const f = parseForecastResponse(sampleForecast());
    expect(f.timezone).toBe("Europe/Istanbul");
    expect(f.current).toMatchObject({ temperature: 0.9, apparentTemperature: -1.9, humidity: 81, isDay: false, weatherCode: 3 });
    expect(f.hourly).toHaveLength(48);
    expect(f.hourly[0]).toEqual({
      time: "2026-12-05T00:00",
      temperature: 5,
      apparentTemperature: 3,
      precipitationProbability: 0,
      precipitation: 0.1,
      weatherCode: 2,
      windSpeed: 8,
      uvIndex: 1.5,
    });
    expect(f.daily).toHaveLength(7);
    expect(f.daily[0]).toMatchObject({ date: "2026-12-05", weatherCode: 61, apparentMin: -4, precipitationProbabilityMax: 55 });
  });

  it("bozuk yanıtta hata fırlatır", () => {
    expect(() => parseForecastResponse({ error: true, reason: "x" })).toThrow(WeatherServiceError);
    const broken = sampleForecast();
    (broken.current as Record<string, unknown>).temperature_2m = "sıcak";
    expect(() => parseForecastResponse(broken)).toThrow(WeatherServiceError);
    expect(() => parseForecastResponse(null)).toThrow(WeatherServiceError);
  });

  it("eksik dizi elemanında hata fırlatır", () => {
    const broken = sampleForecast();
    broken.daily.temperature_2m_max = fill(3, 9);
    expect(() => parseForecastResponse(broken)).toThrow(WeatherServiceError);
  });
});

describe("parseGeocodeResponse", () => {
  it("sonuçları sadeleştirir ve Türkiye adını kısaltır", () => {
    const cities = parseGeocodeResponse({
      results: [
        { id: 298117, name: "Van", latitude: 38.49, longitude: 43.38, country_code: "TR", country: "Türkiye Cumhuriyeti", admin1: "Van", timezone: "Europe/Istanbul", population: 1 },
        { id: 632453, name: "Vantaa", latitude: 60.29, longitude: 25.04, country_code: "FI", country: "Finlandiya", admin1: "Uusimaa" },
      ],
    });
    expect(cities).toEqual([
      { id: 298117, name: "Van", admin1: "Van", country: "Türkiye", latitude: 38.49, longitude: 43.38, timezone: "Europe/Istanbul" },
      { id: 632453, name: "Vantaa", admin1: "Uusimaa", country: "Finlandiya", latitude: 60.29, longitude: 25.04, timezone: undefined },
    ]);
  });

  it("sonuç yoksa boş dizi döner, bozuk yanıtta hata fırlatır", () => {
    expect(parseGeocodeResponse({ generationtime_ms: 1 })).toEqual([]);
    expect(() => parseGeocodeResponse({ results: [{ id: "x" }] })).toThrow(WeatherServiceError);
  });
});

describe("parametreler ve URL'ler", () => {
  it("koordinatları doğrular", () => {
    expect(coordinatesSchema.safeParse({ lat: "39.92", lon: "32.85" }).success).toBe(true);
    expect(coordinatesSchema.safeParse({ lat: "91", lon: "0" }).success).toBe(false);
    expect(coordinatesSchema.safeParse({ lat: "0", lon: "-181" }).success).toBe(false);
    expect(coordinatesSchema.safeParse({ lat: "abc", lon: "0" }).success).toBe(false);
  });

  it("arama metnini doğrular", () => {
    expect(geocodeQuerySchema.safeParse({ q: "İstanbul" }).success).toBe(true);
    expect(geocodeQuerySchema.safeParse({ q: "   " }).success).toBe(false);
    expect(geocodeQuerySchema.safeParse({ q: "a".repeat(81) }).success).toBe(false);
  });

  it("doğru Open-Meteo URL'lerini üretir", () => {
    const g = new URL(buildGeocodeUrl("izmir"));
    expect(g.searchParams.get("name")).toBe("izmir");
    expect(g.searchParams.get("language")).toBe("tr");
    expect(g.searchParams.get("count")).toBe("5");
    const f = new URL(buildForecastUrl(39.92, 32.85));
    expect(f.searchParams.get("timezone")).toBe("auto");
    expect(f.searchParams.get("wind_speed_unit")).toBe("kmh");
    expect(f.searchParams.get("current")).toContain("apparent_temperature");
    expect(f.searchParams.get("daily")).toContain("uv_index_max");
  });
});
