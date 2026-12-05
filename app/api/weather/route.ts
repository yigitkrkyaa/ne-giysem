import { NextResponse, type NextRequest } from "next/server";
import { coordinatesSchema, getForecast } from "@/lib/open-meteo";

const CACHE_HEADERS = { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300" };

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const parsed = coordinatesSchema.safeParse({ lat: params.get("lat") ?? "", lon: params.get("lon") ?? "" });
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz konum bilgisi." }, { status: 400 });
  }
  try {
    const forecast = await getForecast(parsed.data.lat, parsed.data.lon);
    return NextResponse.json(forecast, { headers: CACHE_HEADERS });
  } catch (error) {
    console.error("[weather]", error);
    return NextResponse.json(
      { error: "Hava durumu bilgisine şu an ulaşılamıyor. Lütfen biraz sonra tekrar dene." },
      { status: 502 },
    );
  }
}
