import { describe, expect, it } from "vitest";
import { cityPath, formatCityLabel, locative, slugify } from "@/lib/city";

describe("şehir yardımcıları", () => {
  it("Türkçe karakterleri sadeleştirerek slug üretir", () => {
    expect(slugify("İstanbul")).toBe("istanbul");
    expect(slugify("Şanlıurfa")).toBe("sanliurfa");
    expect(slugify("Iğdır")).toBe("igdir");
    expect(slugify("New York")).toBe("new-york");
  });

  it("paylaşılabilir şehir yolunu üretir", () => {
    expect(cityPath({ name: "Ankara", latitude: 39.9334, longitude: 32.8597 })).toBe("/hava/ankara?lat=39.93&lon=32.86");
  });

  it("şehir etiketini il ve ülkeyle biçimlendirir", () => {
    expect(formatCityLabel({ name: "Ankara", admin1: "Ankara", country: "Türkiye" })).toBe("Ankara, Ankara, Türkiye");
    expect(formatCityLabel({ name: "Van" })).toBe("Van");
  });

  it("doğru bulunma ekini seçer", () => {
    expect(locative("Ankara")).toBe("Ankara'da");
    expect(locative("İzmir")).toBe("İzmir'de");
    expect(locative("Kars")).toBe("Kars'ta");
    expect(locative("Sinop")).toBe("Sinop'ta");
    expect(locative("Ürgüp")).toBe("Ürgüp'te");
    expect(locative("İstanbul")).toBe("İstanbul'da");
  });
});
