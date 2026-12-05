"use client";

import { dayLabel, formatTemp, shortDate } from "@/lib/format";
import type { DailyPoint } from "@/lib/open-meteo";
import { getWeatherIcon, getWeatherLabel } from "@/lib/weather-codes";

export function WeeklyForecast({
  days,
  selected,
  onSelect,
}: {
  days: DailyPoint[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  return (
    <section aria-labelledby="weekly-title" className="card p-4">
      <h2 id="weekly-title" className="mb-1 text-lg font-bold">
        7 günlük tahmin
      </h2>
      <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">O günün kombinini görmek için bir güne dokun.</p>
      <ul className="divide-y divide-slate-200 dark:divide-slate-700">
        {days.map((d, i) => {
          const isSel = i === selected;
          return (
            <li key={d.date}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-pressed={isSel}
                className={`grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-sky-600 ${
                  isSel ? "bg-sky-100 dark:bg-sky-900/50" : "hover:bg-slate-100 dark:hover:bg-slate-800/70"
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold capitalize">{dayLabel(i, d.date)}</span>
                  <span className="block truncate text-xs text-slate-600 dark:text-slate-300">
                    {shortDate(d.date)} · {getWeatherLabel(d.weatherCode)}
                  </span>
                </span>
                <span className="flex items-center gap-1 text-sm">
                  <span aria-hidden="true" className="text-2xl">
                    {getWeatherIcon(d.weatherCode)}
                  </span>
                  {d.precipitationProbabilityMax >= 20 && (
                    <span className="text-xs font-medium text-sky-800 dark:text-sky-300">
                      <span className="sr-only">Yağış olasılığı </span>%{Math.round(d.precipitationProbabilityMax)}
                    </span>
                  )}
                </span>
                <span className="w-20 text-right text-sm tabular-nums">
                  <span className="sr-only">En yüksek </span>
                  <strong>{formatTemp(d.temperatureMax)}</strong>
                  <span className="text-slate-500 dark:text-slate-400">
                    {" "}
                    / <span className="sr-only">en düşük </span>
                    {formatTemp(d.temperatureMin)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
