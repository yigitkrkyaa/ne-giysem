import { NextResponse, type NextRequest } from "next/server";
import { geocodeQuerySchema, searchCities } from "@/lib/open-meteo";

const CACHE_HEADERS = { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300" };

export async function GET(request: NextRequest) {
  const parsed = geocodeQuerySchema.safeParse({ q: request.nextUrl.searchParams.get("q") ?? "" });
  if (!parsed.success) {
    return NextResponse.json({ error: "Lütfen 1–80 karakterlik bir şehir adı yaz." }, { status: 400 });
  }
  try {
    const results = await searchCities(parsed.data.q);
    return NextResponse.json({ results }, { headers: CACHE_HEADERS });
  } catch (error) {
    console.error("[geocode]", error);
    return NextResponse.json(
      { error: "Şehir araması şu an yapılamıyor. Lütfen biraz sonra tekrar dene." },
      { status: 502 },
    );
  }
}
