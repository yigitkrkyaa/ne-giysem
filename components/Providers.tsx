"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { City } from "@/lib/open-meteo";
import {
  DEFAULT_PREFERENCES,
  MAX_FAVORITES,
  isSameCity,
  loadFavorites,
  loadLastCity,
  loadPreferences,
  saveFavorites,
  saveLastCity,
  savePreferences,
  type Preferences,
} from "@/lib/storage";

interface AppState {
  ready: boolean;
  preferences: Preferences;
  setPreferences: (patch: Partial<Preferences>) => void;
  favorites: City[];
  isFavorite: (city: City) => boolean;
  toggleFavorite: (city: City) => boolean;
  removeFavorite: (city: City) => void;
  lastCity: City | null;
  rememberCity: (city: City) => void;
}

const AppContext = createContext<AppState | null>(null);

function applyTheme(theme: Preferences["theme"]) {
  const dark =
    theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [preferences, setPrefsState] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [favorites, setFavorites] = useState<City[]>([]);
  const [lastCity, setLastCity] = useState<City | null>(null);

  useEffect(() => {
    setPrefsState(loadPreferences());
    setFavorites(loadFavorites());
    setLastCity(loadLastCity());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyTheme(preferences.theme);
    if (preferences.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [ready, preferences.theme]);

  const setPreferences = useCallback((patch: Partial<Preferences>) => {
    setPrefsState((prev) => {
      const next = { ...prev, ...patch };
      savePreferences(next);
      return next;
    });
  }, []);

  const isFavorite = useCallback((city: City) => favorites.some((f) => isSameCity(f, city)), [favorites]);

  const toggleFavorite = useCallback(
    (city: City) => {
      const exists = favorites.some((f) => isSameCity(f, city));
      if (!exists && favorites.length >= MAX_FAVORITES) return false;
      const next = exists ? favorites.filter((f) => !isSameCity(f, city)) : [...favorites, city];
      setFavorites(next);
      saveFavorites(next);
      return true;
    },
    [favorites],
  );

  const removeFavorite = useCallback(
    (city: City) => {
      const next = favorites.filter((f) => !isSameCity(f, city));
      setFavorites(next);
      saveFavorites(next);
    },
    [favorites],
  );

  const rememberCity = useCallback((city: City) => {
    setLastCity(city);
    saveLastCity(city);
  }, []);

  const value = useMemo(
    () => ({
      ready,
      preferences,
      setPreferences,
      favorites,
      isFavorite,
      toggleFavorite,
      removeFavorite,
      lastCity,
      rememberCity,
    }),
    [ready, preferences, setPreferences, favorites, isFavorite, toggleFavorite, removeFavorite, lastCity, rememberCity],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp, Providers içinde kullanılmalı");
  return ctx;
}
