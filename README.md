# Ne Giysem? — Hava Durumuna Göre Kıyafet Önerisi

Girdiğin şehrin ya da bulunduğun konumun hava durumuna göre bugün ve önümüzdeki 7 gün için ne giymen gerektiğini öneren, Türkçe ve mobil öncelikli bir web uygulaması.

Uygulama adı tek bir yerde tutulur: [`lib/config.ts`](lib/config.ts) içindeki `APP_NAME`.

## Özellikler

- Şehir arama (300 ms gecikmeli, klavyeyle gezinilebilir) ve tarayıcı konumu
- Anlık hava: sıcaklık, hissedilen sıcaklık, rüzgar, nem, UV
- Bugünün kombini: üst, alt, dış katman, ayakkabı, aksesuar + uyarılar ve ipuçları
- Sabah / Öğle / Akşam sekmeleri, 7 günlük tahmin ve "Yarın ne giysem?" butonu
- Kişisel tercihler: sıcaklık hassasiyeti, aktivite, tema (açık/koyu/sistem)
- Son şehir ve en fazla 5 favori şehir (yalnızca tarayıcıda, `localStorage`)
- Paylaşım (Web Share API, desteklenmezse panoya kopyalama)
- SEO: dinamik başlık, OG görseli, sitemap, robots, PWA manifest
- Analitik veya takip kodu yok

## Teknoloji

Next.js 15 (App Router), TypeScript (strict), Tailwind CSS 4, zod, Vitest, pnpm, Node.js 20.

## Öneri motoru

Kurallar [`lib/outfit-rules.ts`](lib/outfit-rules.ts) içinde sabit olarak tutulur, mantık [`lib/outfit.ts`](lib/outfit.ts) içinde saf fonksiyonlardır. Hesap **hissedilen sıcaklığa** göre yapılır.

| Hissedilen | Üst | Alt | Dış katman | Ayakkabı |
| --- | --- | --- | --- | --- |
| 30°C ve üzeri | Tişört / atlet | Şort, etek veya keten pantolon | — | Sandalet, terlik veya nefes alan spor ayakkabı |
| 24–29°C | Tişört | Şort veya ince pantolon | — | Spor ayakkabı / sandalet |
| 18–23°C | Tişört veya ince gömlek | Kot / pantolon | Akşam için ince hırka | Spor ayakkabı |
| 13–17°C | Uzun kollu / sweatshirt | Kot / pantolon | Hafif ceket / kot ceket | Spor ayakkabı |
| 8–12°C | Kazak / sweatshirt | Kot / kalın pantolon | Mont / trençkot | Bot / kapalı ayakkabı |
| 3–7°C | Kalın kazak, termal içlik | Kalın pantolon | Kaban / şişme mont | Bot + atkı, bere |
| 3°C altı | Termal içlik + kalın kazak | Kalın pantolon | Kalın şişme mont / kaban | Su geçirmez bot + atkı, bere, eldiven |

Kaydırmalar ve ek kurallar:

- **Hassasiyet:** "Çabuk üşürüm" +3°C, "Çabuk ısınırım" −3°C (eşikler buna göre kayar).
- **Yağış:** olasılık ≥ %40 veya > 0,2 mm → şemsiye; ≥ %70 veya > 2 mm → yağmurluk ve su geçirmez ayakkabı; yağmur + rüzgar → kapüşonlu yağmurluk.
- **Kar:** su geçirmez bot, eldiven, kalın çorap, kaygan zemin uyarısı.
- **Rüzgar:** ≥ 30 km/s rüzgar geçirmez dış katman; ≥ 50 km/s "çok rüzgarlı" uyarısı.
- **UV:** ≥ 3 güneş kremi; ≥ 6 şapka, güneş gözlüğü, gölge uyarısı.
- **Gün içi fark:** ≥ 10°C → katmanlı giyin, çıkarılabilir katman.
- **Nem:** ≥ %75 ve ≥ 25°C → pamuk/keten gibi nefes alan kumaş.
- **Sis (45/48):** açık renk / görünür kıyafet. **Fırtına (95–99):** dışarıda uzun kalmama uyarısı.
- **Aktivite:** Spor/Yürüyüş, İş/Okul ve Akşam dışarı seçimleri parçaları uyarlar.

## Hava durumu verisi

Veriler [Open-Meteo](https://open-meteo.com/) Geocoding ve Forecast API'lerinden alınır ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). API anahtarı gerekmez. İstekler `/api/geocode` ve `/api/weather` route'ları üzerinden yapılır ve 10 dakika önbelleklenir.

> **Not:** Open-Meteo'nun ücretsiz API'si ticari olmayan kullanım içindir. Ticari kullanımda [ücretli plan](https://open-meteo.com/en/pricing) gerekir.

## Gizlilik

Konumun yalnızca hava durumunu almak için kullanılır ve saklanmaz. Tercihler, son şehir ve favoriler yalnızca tarayıcında (`localStorage`) tutulur. Çerez, analitik veya takip yoktur.

## Yerel geliştirme

```bash
nvm use            # Node 20
corepack enable    # pnpm 9
pnpm install
pnpm dev           # http://localhost:3000
```

Diğer komutlar:

```bash
pnpm lint
pnpm typecheck
pnpm test          # Vitest; gerçek API'ye istek atmaz
pnpm build
```

### Ortam değişkenleri

Zorunlu değişken yoktur. İsteğe bağlı:

| Değişken | Açıklama |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Kanonik adres (ör. `https://ne-giysem.vercel.app`). Sitemap, robots ve OG için kullanılır. Verilmezse Vercel'in `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` değeri kullanılır. |

## Vercel'e deploy

1. [vercel.com/new](https://vercel.com/new) adresinde GitHub hesabınla giriş yap.
2. **Import Git Repository** altında `ne-giysem` reposunu seç.
3. Framework olarak **Next.js** otomatik algılanır; build ayarlarını değiştirmene gerek yok (pnpm, `pnpm-lock.yaml` üzerinden algılanır).
4. **Settings → General → Node.js Version** değerini **20.x** yap.
5. İstersen **Environment Variables** bölümüne `NEXT_PUBLIC_SITE_URL` ekle.
6. **Deploy**'a tıkla. Sonraki her `main` push'u otomatik deploy edilir, PR'lar için önizleme oluşur.

`vercel.json` fonksiyonları Frankfurt (`fra1`) bölgesinde çalıştırır ve API route'larına 10 sn süre sınırı koyar.

## Lisans

[MIT](LICENSE)
