export const APP_NAME = "Ne Giysem?";
export const APP_TAGLINE = "Hava Durumuna Göre Kıyafet Önerisi";
export const APP_DESCRIPTION =
  "Bulunduğun şehrin hava durumuna göre bugün ve önümüzdeki günlerde ne giymen gerektiğini öneren ücretsiz bir site.";

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
