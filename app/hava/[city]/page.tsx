import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CityView } from "@/components/CityView";
import { cityPath, locative } from "@/lib/city";
import { APP_NAME } from "@/lib/config";
import { resolveCity } from "@/lib/resolve-city";

interface Props {
  params: Promise<{ city: string }>;
  searchParams: Promise<{ lat?: string | string[]; lon?: string | string[] }>;
}

const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);

async function load({ params, searchParams }: Props) {
  const [{ city }, sp] = await Promise.all([params, searchParams]);
  return resolveCity(decodeURIComponent(city).toLowerCase(), first(sp.lat), first(sp.lon));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const city = await load(props);
  if (!city) return { title: "Şehir bulunamadı" };
  const title = `${locative(city.name)} bugün ne giysem?`;
  const description = `${city.name} için güncel hava durumu ve hava durumuna göre bugün, yarın ve 7 gün boyunca ne giymen gerektiğine dair öneriler.`;
  return {
    title: { absolute: `${title} | ${APP_NAME}` },
    description,
    alternates: { canonical: cityPath(city) },
    openGraph: { title, description, url: cityPath(city) },
  };
}

export default async function CityPage(props: Props) {
  const city = await load(props);
  if (!city) notFound();
  return <CityView key={`${city.latitude},${city.longitude}`} city={city} remember />;
}
