"use client";

import { useEffect, useState } from "react";
import { useApp } from "./Providers";

export function ThemeToggle() {
  const { preferences, setPreferences, ready } = useApp();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, [preferences.theme, ready]);

  const label = isDark ? "Açık temaya geç" : "Koyu temaya geç";
  return (
    <button
      type="button"
      onClick={() => {
        const next = isDark ? "light" : "dark";
        setIsDark(!isDark);
        setPreferences({ theme: next });
      }}
      className="btn-ghost h-10 w-10 !p-0"
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true">{isDark ? "☀️" : "🌙"}</span>
    </button>
  );
}
