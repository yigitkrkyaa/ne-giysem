"use client";

import Link from "next/link";
import { cityPath } from "@/lib/city";
import { useApp } from "./Providers";

export function FavoriteCities() {
  const { favorites, removeFavorite, ready } = useApp();
  if (!ready || favorites.length === 0) return null;
  return (
    <section aria-labelledby="favorites-title" className="card p-4">
      <h2 id="favorites-title" className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
        Favori şehirlerin
      </h2>
      <ul className="flex flex-wrap gap-2">
        {favorites.map((city) => (
          <li key={`${city.latitude},${city.longitude}`} className="flex items-center rounded-full bg-sky-100 dark:bg-sky-900/50">
            <Link
              href={cityPath(city)}
              className="rounded-l-full py-1.5 pl-3 pr-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              <span aria-hidden="true">⭐ </span>
              {city.name}
            </Link>
            <button
              type="button"
              onClick={() => removeFavorite(city)}
              aria-label={`${city.name} şehrini favorilerden çıkar`}
              className="rounded-r-full py-1.5 pl-1 pr-3 text-sm text-slate-600 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-sky-600 dark:text-slate-300"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
