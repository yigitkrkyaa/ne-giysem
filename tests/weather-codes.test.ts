import { describe, expect, it } from "vitest";
import {
  KNOWN_WEATHER_CODES,
  getBackground,
  getWeatherIcon,
  getWeatherLabel,
  isFog,
  isRain,
  isSnow,
  isThunderstorm,
} from "@/lib/weather-codes";

describe("WMO hava durumu kodları", () => {
  it("tüm standart kodları kapsar", () => {
    const expected = [0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99];
    expect(KNOWN_WEATHER_CODES.sort((a, b) => a - b)).toEqual(expected);
  });

  it("Türkçe açıklama ve gündüz/gece ikonu döner", () => {
    expect(getWeatherLabel(0)).toBe("Açık");
    expect(getWeatherIcon(0, true)).toBe("☀️");
    expect(getWeatherIcon(0, false)).toBe("🌙");
    expect(getWeatherLabel(61)).toBe("Hafif yağmur");
    expect(getWeatherIcon(61)).toBe("🌦️");
    expect(getWeatherLabel(95)).toBe("Gök gürültülü fırtına");
    expect(getWeatherIcon(95)).toBe("⛈️");
  });

  it("bilinmeyen kodda çökmez", () => {
    expect(getWeatherLabel(42)).toBe("Bilinmeyen hava durumu");
  });

  it("kategorileri doğru sınıflandırır", () => {
    expect(isFog(45) && isFog(48)).toBe(true);
    expect(isRain(61) && isRain(81) && isRain(53)).toBe(true);
    expect(isRain(71)).toBe(false);
    expect(isSnow(75) && isSnow(86)).toBe(true);
    expect(isThunderstorm(96)).toBe(true);
  });

  it("arka plan temasını seçer", () => {
    expect(getBackground(0, true)).toBe("clear");
    expect(getBackground(0, false)).toBe("night");
    expect(getBackground(63, true)).toBe("rain");
    expect(getBackground(73, false)).toBe("snow");
    expect(getBackground(95, true)).toBe("storm");
    expect(getBackground(45, true)).toBe("fog");
  });
});
