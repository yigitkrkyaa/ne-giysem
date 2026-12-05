"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { formatTemp, outfitTitle } from "@/lib/format";
import type { City, Forecast } from "@/lib/open-meteo";
import {
  computeDayParts,
  recommendForDay,
  recommendForDayPart,
  remainingDayParts,
  type Outfit,
} from "@/lib/outfit";
import { isFirstVisitInSession } from "@/lib/storage";
import { getBackground } from "@/lib/weather-codes";
import { CitySearch } from "./CitySearch";
import { CurrentWeather } from "./CurrentWeather";
import { DayPartTabs } from "./DayPartTabs";
import { Header } from "./Header";
import { OutfitCard } from "./OutfitCard";
import { useApp } from "./Providers";
import { ShareButton } from "./ShareButton";
import { WeatherBackdrop } from "./WeatherBackdrop";
import { WeeklyForecast } from "./WeeklyForecast";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ok"; data: Forecast };

const OFFLINE_MESSAGE = "İnternet bağlantın yok gibi görünüyor. Bağlantını kontrol edip tekrar dene.";
const GENERIC_MESSAGE = "Hava durumu bilgisine şu an ulaşılamıyor. Lütfen biraz sonra tekrar dene.";

function useForecast(lat: number, lon: number) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    (async () => {
      if (!navigator.onLine) {
        setState({ status: "error", message: OFFLINE_MESSAGE });
        return;
      }
      try {
        const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`, { signal: controller.signal });
        const body = (await res.json().catch(() => null)) as (Forecast & { error?: string }) | null;
        if (!res.ok || !body || body.error) {
          setState({ status: "error", message: body?.error ?? GENERIC_MESSAGE });
          return;
        }
        setState({ status: "ok", data: body });
      } catch {
        if (controller.signal.aborted) return;
        setState({ status: "error", message: navigator.onLine ? GENERIC_MESSAGE : OFFLINE_MESSAGE });
      }
    })();
    return () => controller.abort();
  }, [lat, lon, attempt]);

  return { state, retry: () => setAttempt((n) => n + 1) };
}

function Skeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Hava durumu yükleniyor">
      <div className="card space-y-3 p-5">
        <div className="skeleton h-7 w-40" />
        <div className="skeleton h-4 w-56" />
        <div className="flex items-center gap-4 pt-2">
          <div className="skeleton h-16 w-16 rounded-full" />
          <div className="skeleton h-12 w-28" />
        </div>
        <div className="grid grid-cols-3 gap-2 pt-2">
          <div className="skeleton h-12" />
          <div className="skeleton h-12" />
          <div className="skeleton h-12" />
        </div>
      </div>
      <div className="card space-y-3 p-5">
        <div className="skeleton h-6 w-48" />
        <div className="skeleton h-5 w-full" />
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="skeleton h-14" />
          <div className="skeleton h-14" />
          <div className="skeleton h-14" />
          <div className="skeleton h-14" />
        </div>
      </div>
      <span className="sr-only" role="status">
        Yükleniyor…
      </span>
    </div>
  );
}

function shareText(cityName: string, title: string, outfit: Outfit): string {
  const l = outfit.layers;
  return [
    `${cityName} – ${title}: ${outfit.summary}`,
    `👕 ${l.top}`,
    `👖 ${l.bottom}`,
    l.outer ? `🧥 ${l.outer}` : null,
    `👟 ${l.shoes}`,
    l.accessories.length ? `🎒 ${l.accessories.join(", ")}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

export function CityView({
  city,
  remember = false,
  isLocation = false,
  onBack,
}: {
  city: City;
  remember?: boolean;
  isLocation?: boolean;
  onBack?: () => void;
}) {
  const { preferences, rememberCity } = useApp();
  const { state, retry } = useForecast(city.latitude, city.longitude);
  const [dayIndex, setDayIndex] = useState(0);
  const [part, setPart] = useState("day");
  const outfitRef = useRef<HTMLElement>(null);

  useEffect(() => {
    isFirstVisitInSession();
  }, []);

  useEffect(() => {
    if (remember) rememberCity(city);
    // Sadece şehir değiştiğinde kaydet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remember, city.latitude, city.longitude, city.name]);

  const data = state.status === "ok" ? state.data : null;
  const { sensitivity, activity } = preferences;

  const view = useMemo(() => {
    if (!data) return null;
    const prefs = { sensitivity, activity };
    const daily = data.daily[dayIndex];
    if (!daily) return null;
    const isToday = dayIndex === 0;
    const parts = computeDayParts(data.hourly, daily.date);
    const humidity = isToday ? data.current.humidity : undefined;
    const selectedPart = parts.find((p) => p.id === part);
    const outfit = selectedPart
      ? recommendForDayPart(selectedPart, prefs, { humidity, daily })
      : recommendForDay(isToday ? remainingDayParts(parts, data.current.time) : parts, prefs, { daily, humidity });
    const subtitle = selectedPart
      ? `${selectedPart.label} (${String(selectedPart.startHour).padStart(2, "0")}:00–${selectedPart.endHour}:59) · Hissedilen ~${formatTemp(selectedPart.feelsLike)}`
      : `Tüm gün · Hissedilen ${formatTemp(daily.apparentMin)} / ${formatTemp(daily.apparentMax)}`;
    return { daily, parts, outfit, subtitle, title: outfitTitle(dayIndex, daily.date) };
  }, [data, dayIndex, part, sensitivity, activity]);

  const selectDay = (index: number, scroll = false) => {
    setDayIndex(index);
    setPart("day");
    if (scroll) outfitRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const background = data ? getBackground(data.current.weatherCode, data.current.isDay) : "home";
  const tabOptions = view ? [{ id: "day", label: "Tüm gün" }, ...view.parts.map((p) => ({ id: p.id, label: p.label }))] : [];

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-6">
      <WeatherBackdrop kind={background} />
      <Header />
      <div className="mb-4 flex items-center gap-2">
        {onBack && (
          <button type="button" onClick={onBack} className="btn-ghost h-11 shrink-0" aria-label="Şehir aramaya dön">
            <span aria-hidden="true">←</span>
          </button>
        )}
        <CitySearch compact />
      </div>

      {state.status === "loading" && <Skeleton />}

      {state.status === "error" && (
        <div role="alert" className="card space-y-3 p-6 text-center">
          <p className="text-4xl" aria-hidden="true">
            🌧️
          </p>
          <p className="font-medium">{state.message}</p>
          <button type="button" onClick={retry} className="btn-primary">
            Tekrar dene
          </button>
        </div>
      )}

      {data && view && view.outfit && (
        <div className="space-y-4">
          <CurrentWeather city={city} current={data.current} today={data.daily[0]} canFavorite={!isLocation} />

          <div className="flex gap-2" role="group" aria-label="Gün seçimi">
            <button
              type="button"
              className={dayIndex === 0 ? "btn-primary" : "btn-ghost"}
              aria-pressed={dayIndex === 0}
              onClick={() => selectDay(0)}
            >
              Bugün
            </button>
            <button
              type="button"
              className={dayIndex === 1 ? "btn-primary" : "btn-ghost"}
              aria-pressed={dayIndex === 1}
              onClick={() => selectDay(1)}
              disabled={data.daily.length < 2}
            >
              <span aria-hidden="true">👀</span>
              Yarın ne giysem?
            </button>
          </div>

          <section ref={outfitRef} aria-labelledby="outfit-title" className="card scroll-mt-4 space-y-4 p-5">
            <div>
              <h2 id="outfit-title" className="text-xl font-bold capitalize-first">
                <span aria-hidden="true">👗 </span>
                {view.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">{view.subtitle}</p>
            </div>
            {tabOptions.length > 1 && (
              <DayPartTabs options={tabOptions} value={part} onChange={setPart} panelId="outfit-panel" />
            )}
            <div id="outfit-panel" role={tabOptions.length > 1 ? "tabpanel" : undefined} aria-labelledby={tabOptions.length > 1 ? `tab-${part}` : undefined}>
              <OutfitCard outfit={view.outfit} />
            </div>
            <ShareButton
              title={view.title}
              text={shareText(city.name, view.title, view.outfit)}
              url={isLocation ? window.location.origin : undefined}
            />
          </section>

          <WeeklyForecast days={data.daily} selected={dayIndex} onSelect={(i) => selectDay(i, true)} />
        </div>
      )}
    </main>
  );
}
