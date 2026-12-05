"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { APP_NAME } from "@/lib/config";
import { cityPath, roundCoord } from "@/lib/city";
import type { City } from "@/lib/open-meteo";
import { isFirstVisitInSession } from "@/lib/storage";
import { CitySearch } from "./CitySearch";
import { CityView } from "./CityView";
import { FavoriteCities } from "./FavoriteCities";
import { Header } from "./Header";
import { LocateButton } from "./LocateButton";
import { useApp } from "./Providers";
import { WeatherBackdrop } from "./WeatherBackdrop";

export function HomeView() {
  const router = useRouter();
  const { ready, lastCity } = useApp();
  const [located, setLocated] = useState<City | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (isFirstVisitInSession() && lastCity) router.replace(cityPath(lastCity));
    // Yalnızca depolama yüklendiğinde bir kez çalışır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (located) {
    return <CityView city={located} isLocation onBack={() => setLocated(null)} />;
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-6">
      <WeatherBackdrop kind="home" />
      <Header />
      <section className="pt-8 text-center sm:pt-14">
        <p className="text-6xl" aria-hidden="true">
          🧥☂️🕶️
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{APP_NAME}</h1>
        <p className="mx-auto mt-2 max-w-md text-base text-slate-800 dark:text-slate-200">
          Şehrini seç, hava durumuna göre bugün ne giyeceğini söyleyeyim.
        </p>
      </section>
      <div className="card mt-8 space-y-4 p-5">
        <CitySearch autoFocus={false} />
        <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
          <span className="h-px flex-1 bg-slate-300 dark:bg-slate-700" />
          veya
          <span className="h-px flex-1 bg-slate-300 dark:bg-slate-700" />
        </div>
        <LocateButton
          onLocate={({ latitude, longitude }) =>
            setLocated({
              id: 0,
              name: "Konumum",
              latitude: roundCoord(latitude),
              longitude: roundCoord(longitude),
            })
          }
        />
      </div>
      <div className="mt-4">
        <FavoriteCities />
      </div>
    </main>
  );
}
