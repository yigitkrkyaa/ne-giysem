export interface WeatherCodeInfo {
  label: string;
  dayIcon: string;
  nightIcon: string;
}

export type WeatherBackground = "clear" | "cloudy" | "fog" | "rain" | "snow" | "storm" | "night";

const CODES: Record<number, WeatherCodeInfo> = {
  0: { label: "Açık", dayIcon: "☀️", nightIcon: "🌙" },
  1: { label: "Çoğunlukla açık", dayIcon: "🌤️", nightIcon: "🌙" },
  2: { label: "Parçalı bulutlu", dayIcon: "⛅", nightIcon: "☁️" },
  3: { label: "Kapalı", dayIcon: "☁️", nightIcon: "☁️" },
  45: { label: "Sisli", dayIcon: "🌫️", nightIcon: "🌫️" },
  48: { label: "Kırağılı sis", dayIcon: "🌫️", nightIcon: "🌫️" },
  51: { label: "Hafif çisenti", dayIcon: "🌦️", nightIcon: "🌧️" },
  53: { label: "Çisenti", dayIcon: "🌦️", nightIcon: "🌧️" },
  55: { label: "Yoğun çisenti", dayIcon: "🌧️", nightIcon: "🌧️" },
  56: { label: "Hafif dondurucu çisenti", dayIcon: "🌧️", nightIcon: "🌧️" },
  57: { label: "Yoğun dondurucu çisenti", dayIcon: "🌧️", nightIcon: "🌧️" },
  61: { label: "Hafif yağmur", dayIcon: "🌦️", nightIcon: "🌧️" },
  63: { label: "Yağmur", dayIcon: "🌧️", nightIcon: "🌧️" },
  65: { label: "Şiddetli yağmur", dayIcon: "🌧️", nightIcon: "🌧️" },
  66: { label: "Hafif dondurucu yağmur", dayIcon: "🌧️", nightIcon: "🌧️" },
  67: { label: "Şiddetli dondurucu yağmur", dayIcon: "🌧️", nightIcon: "🌧️" },
  71: { label: "Hafif kar", dayIcon: "🌨️", nightIcon: "🌨️" },
  73: { label: "Kar", dayIcon: "🌨️", nightIcon: "🌨️" },
  75: { label: "Yoğun kar", dayIcon: "❄️", nightIcon: "❄️" },
  77: { label: "Kar taneleri", dayIcon: "🌨️", nightIcon: "🌨️" },
  80: { label: "Hafif sağanak", dayIcon: "🌦️", nightIcon: "🌧️" },
  81: { label: "Sağanak", dayIcon: "🌧️", nightIcon: "🌧️" },
  82: { label: "Şiddetli sağanak", dayIcon: "⛈️", nightIcon: "⛈️" },
  85: { label: "Hafif kar sağanağı", dayIcon: "🌨️", nightIcon: "🌨️" },
  86: { label: "Yoğun kar sağanağı", dayIcon: "❄️", nightIcon: "❄️" },
  95: { label: "Gök gürültülü fırtına", dayIcon: "⛈️", nightIcon: "⛈️" },
  96: { label: "Hafif dolulu fırtına", dayIcon: "⛈️", nightIcon: "⛈️" },
  99: { label: "Şiddetli dolulu fırtına", dayIcon: "⛈️", nightIcon: "⛈️" },
};

const UNKNOWN: WeatherCodeInfo = { label: "Bilinmeyen hava durumu", dayIcon: "🌡️", nightIcon: "🌡️" };

export const KNOWN_WEATHER_CODES = Object.keys(CODES).map(Number);

export function getWeatherInfo(code: number): WeatherCodeInfo {
  return CODES[code] ?? UNKNOWN;
}

export function getWeatherLabel(code: number): string {
  return getWeatherInfo(code).label;
}

export function getWeatherIcon(code: number, isDay = true): string {
  const info = getWeatherInfo(code);
  return isDay ? info.dayIcon : info.nightIcon;
}

export const isFog = (code: number) => code === 45 || code === 48;
export const isDrizzle = (code: number) => code >= 51 && code <= 57;
export const isRain = (code: number) =>
  (code >= 51 && code <= 67) || (code >= 80 && code <= 82);
export const isSnow = (code: number) => (code >= 71 && code <= 77) || code === 85 || code === 86;
export const isThunderstorm = (code: number) => code >= 95 && code <= 99;

export function getBackground(code: number, isDay: boolean): WeatherBackground {
  if (isThunderstorm(code)) return "storm";
  if (isSnow(code)) return "snow";
  if (isRain(code)) return "rain";
  if (!isDay) return "night";
  if (isFog(code)) return "fog";
  if (code === 3 || code === 2) return "cloudy";
  return "clear";
}
