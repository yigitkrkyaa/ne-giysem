"use client";

import { formatCityLabel } from "@/lib/city";
import { formatTemp } from "@/lib/format";
import type { City, CurrentWeather as Current, DailyPoint } from "@/lib/open-meteo";
import { getWeatherIcon, getWeatherLabel } from "@/lib/weather-codes";
import { useApp } from "./Providers";
import { useState } from "react";

export function CurrentWeather({
  city,
  current,
  today,
  canFavorite,
}: {
  city: City;
  current: Current;
  today?: DailyPoint;
  canFavorite: boolean;
}) {
  const { isFavorite, toggleFavorite } = useApp();
  const [note, setNote] = useState("");
  const fav = isFavorite(city);
  const label = getWeatherLabel(current.weatherCode);

  return (
    <section aria-labelledby="current-title" className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 id="current-title" className="truncate text-2xl font-extrabold tracking-tight">
            {city.name}
          </h1>
          <p className="truncate text-sm text-slate-600 dark:text-slate-300">
            {formatCityLabel(city).slice(city.name.length + 2) || "Bulunduğun konum"}
          </p>
        </div>
        {canFavorite && (
          <button
            type="button"
            onClick={() => {
              const ok = toggleFavorite(city);
              setNote(ok ? "" : "En fazla 5 favori şehir ekleyebilirsin.");
            }}
            aria-pressed={fav}
            aria-label={fav ? "Favorilerden çıkar" : "Favorilere ekle"}
            title={fav ? "Favorilerden çıkar" : "Favorilere ekle"}
            className="btn-ghost h-10 w-10 shrink-0 !p-0 text-lg"
          >
            <span aria-hidden="true">{fav ? "⭐" : "☆"}</span>
          </button>
        )}
      </div>
      {note && (
        <p role="status" className="mt-2 text-sm text-amber-800 dark:text-amber-200">
          {note}
        </p>
      )}

      <div className="mt-4 flex items-center gap-4">
        <span aria-hidden="true" className="text-6xl leading-none">
          {getWeatherIcon(current.weatherCode, current.isDay)}
        </span>
        <div>
          <p className="text-5xl font-extrabold leading-none tracking-tight">
            <span className="sr-only">Anlık sıcaklık </span>
            {formatTemp(current.temperature)}
          </p>
          <p className="mt-1 text-base font-medium">{label}</p>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Hissedilen <strong>{formatTemp(current.apparentTemperature)}</strong>
            {today && (
              <>
                {" "}
                · En yüksek {formatTemp(today.temperatureMax)} · En düşük {formatTemp(today.temperatureMin)}
              </>
            )}
          </p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-2xl bg-slate-100/80 px-2 py-2 dark:bg-slate-800/80">
          <dt className="text-slate-600 dark:text-slate-300">
            <span aria-hidden="true">💨 </span>Rüzgar
          </dt>
          <dd className="font-semibold">{Math.round(current.windSpeed)} km/s</dd>
        </div>
        <div className="rounded-2xl bg-slate-100/80 px-2 py-2 dark:bg-slate-800/80">
          <dt className="text-slate-600 dark:text-slate-300">
            <span aria-hidden="true">💧 </span>Nem
          </dt>
          <dd className="font-semibold">%{Math.round(current.humidity)}</dd>
        </div>
        <div className="rounded-2xl bg-slate-100/80 px-2 py-2 dark:bg-slate-800/80">
          <dt className="text-slate-600 dark:text-slate-300">
            <span aria-hidden="true">🔆 </span>UV
          </dt>
          <dd className="font-semibold">{today ? Math.round(today.uvIndexMax) : "–"}</dd>
        </div>
      </dl>
    </section>
  );
}
