import { z } from "zod";

export const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
export const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

export const CURRENT_FIELDS = [
  "temperature_2m",
  "apparent_temperature",
  "relative_humidity_2m",
  "precipitation",
  "rain",
  "snowfall",
  "weather_code",
  "wind_speed_10m",
  "wind_gusts_10m",
  "is_day",
] as const;

export const HOURLY_FIELDS = [
  "temperature_2m",
  "apparent_temperature",
  "precipitation_probability",
  "precipitation",
  "weather_code",
  "wind_speed_10m",
  "uv_index",
] as const;

export const DAILY_FIELDS = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "apparent_temperature_max",
  "apparent_temperature_min",
  "precipitation_probability_max",
  "precipitation_sum",
  "uv_index_max",
  "sunrise",
  "sunset",
  "wind_speed_10m_max",
] as const;

export const FORECAST_DAYS = 7;
export const HOURLY_DAYS = 2;

export class WeatherServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WeatherServiceError";
  }
}

// ---------- Parametre doğrulama ----------

export const coordinatesSchema = z.object({
  lat: z.coerce.number().finite().min(-90).max(90),
  lon: z.coerce.number().finite().min(-180).max(180),
});

export const geocodeQuerySchema = z.object({
  q: z.string().trim().min(1).max(80),
});

// ---------- Geocoding ----------

const rawGeocodeResultSchema = z.object({
  id: z.number(),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  country: z.string().optional(),
  country_code: z.string().optional(),
  admin1: z.string().optional(),
  timezone: z.string().optional(),
});

const rawGeocodeResponseSchema = z.object({
  results: z.array(rawGeocodeResultSchema).optional(),
});

export const citySchema = z.object({
  id: z.number(),
  name: z.string().min(1).max(120),
  admin1: z.string().max(120).optional(),
  country: z.string().max(120).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: z.string().max(80).optional(),
});

export type City = z.infer<typeof citySchema>;

function countryName(country?: string, code?: string): string | undefined {
  if (code === "TR") return "Türkiye";
  return country;
}

export function parseGeocodeResponse(data: unknown): City[] {
  const parsed = rawGeocodeResponseSchema.safeParse(data);
  if (!parsed.success) throw new WeatherServiceError("Geçersiz şehir arama yanıtı");
  return (parsed.data.results ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    admin1: r.admin1,
    country: countryName(r.country, r.country_code),
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone,
  }));
}

export function buildGeocodeUrl(query: string, count = 5): string {
  const params = new URLSearchParams({
    name: query,
    count: String(count),
    language: "tr",
    format: "json",
  });
  return `${GEOCODE_URL}?${params}`;
}

// ---------- Forecast ----------

const num = z.number();
const nullableNum = z.number().nullable();
const times = z.array(z.string());

const rawForecastSchema = z.object({
  timezone: z.string(),
  current: z.object({
    time: z.string(),
    temperature_2m: num,
    apparent_temperature: num,
    relative_humidity_2m: num,
    precipitation: num,
    rain: num,
    snowfall: num,
    weather_code: num,
    wind_speed_10m: num,
    wind_gusts_10m: num,
    is_day: num,
  }),
  hourly: z.object({
    time: times,
    temperature_2m: z.array(num),
    apparent_temperature: z.array(num),
    precipitation_probability: z.array(nullableNum),
    precipitation: z.array(nullableNum),
    weather_code: z.array(num),
    wind_speed_10m: z.array(nullableNum),
    uv_index: z.array(nullableNum),
  }),
  daily: z.object({
    time: times,
    weather_code: z.array(num),
    temperature_2m_max: z.array(num),
    temperature_2m_min: z.array(num),
    apparent_temperature_max: z.array(num),
    apparent_temperature_min: z.array(num),
    precipitation_probability_max: z.array(nullableNum),
    precipitation_sum: z.array(nullableNum),
    uv_index_max: z.array(nullableNum),
    sunrise: times,
    sunset: times,
    wind_speed_10m_max: z.array(nullableNum),
  }),
});

export const currentWeatherSchema = z.object({
  time: z.string(),
  temperature: z.number(),
  apparentTemperature: z.number(),
  humidity: z.number(),
  precipitation: z.number(),
  rain: z.number(),
  snowfall: z.number(),
  weatherCode: z.number(),
  windSpeed: z.number(),
  windGusts: z.number(),
  isDay: z.boolean(),
});

export const hourlyPointSchema = z.object({
  time: z.string(),
  temperature: z.number(),
  apparentTemperature: z.number(),
  precipitationProbability: z.number(),
  precipitation: z.number(),
  weatherCode: z.number(),
  windSpeed: z.number(),
  uvIndex: z.number(),
});

export const dailyPointSchema = z.object({
  date: z.string(),
  weatherCode: z.number(),
  temperatureMax: z.number(),
  temperatureMin: z.number(),
  apparentMax: z.number(),
  apparentMin: z.number(),
  precipitationProbabilityMax: z.number(),
  precipitationSum: z.number(),
  uvIndexMax: z.number(),
  sunrise: z.string(),
  sunset: z.string(),
  windSpeedMax: z.number(),
});

export const forecastSchema = z.object({
  timezone: z.string(),
  current: currentWeatherSchema,
  hourly: z.array(hourlyPointSchema),
  daily: z.array(dailyPointSchema),
});

export type CurrentWeather = z.infer<typeof currentWeatherSchema>;
export type HourlyPoint = z.infer<typeof hourlyPointSchema>;
export type DailyPoint = z.infer<typeof dailyPointSchema>;
export type Forecast = z.infer<typeof forecastSchema>;

const orZero = (v: number | null | undefined) => (typeof v === "number" ? v : 0);

function at<T>(arr: readonly T[], i: number, field: string): T {
  const v = arr[i];
  if (v === undefined) throw new WeatherServiceError(`Eksik veri: ${field}`);
  return v;
}

export function parseForecastResponse(data: unknown): Forecast {
  const parsed = rawForecastSchema.safeParse(data);
  if (!parsed.success) throw new WeatherServiceError("Geçersiz hava durumu yanıtı");
  const { timezone, current: c, hourly: h, daily: d } = parsed.data;

  const hourCount = Math.min(h.time.length, HOURLY_DAYS * 24);
  const hourly: HourlyPoint[] = [];
  for (let i = 0; i < hourCount; i++) {
    hourly.push({
      time: at(h.time, i, "hourly.time"),
      temperature: at(h.temperature_2m, i, "hourly.temperature_2m"),
      apparentTemperature: at(h.apparent_temperature, i, "hourly.apparent_temperature"),
      precipitationProbability: orZero(h.precipitation_probability[i]),
      precipitation: orZero(h.precipitation[i]),
      weatherCode: at(h.weather_code, i, "hourly.weather_code"),
      windSpeed: orZero(h.wind_speed_10m[i]),
      uvIndex: orZero(h.uv_index[i]),
    });
  }

  const daily: DailyPoint[] = d.time.map((date, i) => ({
    date,
    weatherCode: at(d.weather_code, i, "daily.weather_code"),
    temperatureMax: at(d.temperature_2m_max, i, "daily.temperature_2m_max"),
    temperatureMin: at(d.temperature_2m_min, i, "daily.temperature_2m_min"),
    apparentMax: at(d.apparent_temperature_max, i, "daily.apparent_temperature_max"),
    apparentMin: at(d.apparent_temperature_min, i, "daily.apparent_temperature_min"),
    precipitationProbabilityMax: orZero(d.precipitation_probability_max[i]),
    precipitationSum: orZero(d.precipitation_sum[i]),
    uvIndexMax: orZero(d.uv_index_max[i]),
    sunrise: at(d.sunrise, i, "daily.sunrise"),
    sunset: at(d.sunset, i, "daily.sunset"),
    windSpeedMax: orZero(d.wind_speed_10m_max[i]),
  }));

  return {
    timezone,
    current: {
      time: c.time,
      temperature: c.temperature_2m,
      apparentTemperature: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      precipitation: c.precipitation,
      rain: c.rain,
      snowfall: c.snowfall,
      weatherCode: c.weather_code,
      windSpeed: c.wind_speed_10m,
      windGusts: c.wind_gusts_10m,
      isDay: c.is_day === 1,
    },
    hourly,
    daily,
  };
}

export function buildForecastUrl(lat: number, lon: number): string {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: CURRENT_FIELDS.join(","),
    hourly: HOURLY_FIELDS.join(","),
    daily: DAILY_FIELDS.join(","),
    timezone: "auto",
    wind_speed_unit: "kmh",
    forecast_days: String(FORECAST_DAYS),
  });
  return `${FORECAST_URL}?${params}`;
}

// ---------- Sunucu tarafı istemci ----------

const REVALIDATE_SECONDS = 600;
const TIMEOUT_MS = 8000;

async function getJson(url: string): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new WeatherServiceError("Open-Meteo'ya ulaşılamadı");
  }
  if (!res.ok) throw new WeatherServiceError(`Open-Meteo HTTP ${res.status}`);
  try {
    return await res.json();
  } catch {
    throw new WeatherServiceError("Open-Meteo yanıtı okunamadı");
  }
}

export async function searchCities(query: string, count = 5): Promise<City[]> {
  return parseGeocodeResponse(await getJson(buildGeocodeUrl(query, count)));
}

export async function getForecast(lat: number, lon: number): Promise<Forecast> {
  return parseForecastResponse(await getJson(buildForecastUrl(lat, lon)));
}
