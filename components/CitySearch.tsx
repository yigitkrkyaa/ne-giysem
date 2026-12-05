"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cityPath, formatCityLabel } from "@/lib/city";
import type { City } from "@/lib/open-meteo";

type Status = "idle" | "loading" | "done" | "error";

export function CitySearch({ autoFocus = false, compact = false }: { autoFocus?: boolean; compact?: boolean }) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<City[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setStatus("idle");
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus("loading");
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(q.slice(0, 80))}`, {
          signal: controller.signal,
        });
        const data = (await res.json()) as { results?: City[]; error?: string };
        if (!res.ok) throw new Error(data.error ?? "Şehir araması yapılamadı.");
        setResults(data.results ?? []);
        setActive(-1);
        setStatus("done");
        setOpen(true);
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(
          typeof navigator !== "undefined" && !navigator.onLine
            ? "İnternet bağlantın yok gibi görünüyor."
            : e instanceof Error && e.message
              ? e.message
              : "Şehir araması yapılamadı.",
        );
        setStatus("error");
        setOpen(true);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const select = (city: City) => {
    setOpen(false);
    setQuery("");
    router.push(cityPath(city));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      const city = results[active] ?? results[0];
      if (city) {
        e.preventDefault();
        select(city);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showList = open && query.trim().length >= 2 && status !== "loading";

  return (
    <div ref={wrapperRef} className="relative w-full">
      <label htmlFor="city-search" className={compact ? "sr-only" : "mb-2 block text-lg font-semibold"}>
        Hangi şehirdesin?
      </label>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg">
          🔎
        </span>
        <input
          id="city-search"
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          maxLength={80}
          placeholder={compact ? "Başka bir şehir ara…" : "Örn. İstanbul, İzmir, Van"}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => results.length > 0 && setOpen(true)}
          onKeyDown={onKeyDown}
          className={`w-full rounded-full bg-white/95 pl-12 pr-12 text-slate-900 shadow-md ring-1 ring-black/10 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-600 dark:bg-slate-900/95 dark:text-slate-100 dark:ring-white/15 dark:placeholder:text-slate-400 ${
            compact ? "h-11 text-base" : "h-14 text-lg"
          }`}
        />
        {status === "loading" && (
          <span
            role="status"
            aria-label="Aranıyor"
            className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin rounded-full border-2 border-sky-600 border-t-transparent"
          />
        )}
      </div>
      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Şehir önerileri"
          className="absolute z-30 mt-2 max-h-80 w-full overflow-auto rounded-3xl bg-white p-1 text-slate-900 shadow-xl ring-1 ring-black/10 dark:bg-slate-900 dark:text-slate-100 dark:ring-white/15"
        >
          {status === "error" && <li className="px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</li>}
          {status === "done" && results.length === 0 && (
            <li className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
              Bu isimde bir şehir bulamadım. Yazımı kontrol eder misin?
            </li>
          )}
          {results.map((city, i) => (
            <li
              key={city.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(city)}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer rounded-2xl px-4 py-3 ${i === active ? "bg-sky-100 dark:bg-sky-900/60" : ""}`}
            >
              <span className="font-semibold">{city.name}</span>
              <span className="text-slate-600 dark:text-slate-300">
                {formatCityLabel(city).slice(city.name.length)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
