"use client";

import { useState } from "react";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export function LocateButton({ onLocate }: { onLocate: (coords: Coordinates) => void }) {
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState("");

  const focusSearch = () => document.getElementById("city-search")?.focus();

  const locate = () => {
    setMessage("");
    if (!("geolocation" in navigator)) {
      setMessage("Tarayıcın konum özelliğini desteklemiyor. Şehrini yukarıdan arayabilirsin.");
      focusSearch();
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onLocate({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      },
      (err) => {
        setLocating(false);
        setMessage(
          err.code === err.PERMISSION_DENIED
            ? "Konum izni verilmedi, sorun değil. Şehrini yukarıdaki kutudan arayabilirsin."
            : "Konumunu şu an alamadım. Şehrini yukarıdaki kutudan arayabilirsin.",
        );
        focusSearch();
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 },
    );
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button type="button" onClick={locate} disabled={locating} className="btn-ghost h-11 px-5">
        <span aria-hidden="true">📍</span>
        {locating ? "Konum alınıyor…" : "Konumumu kullan"}
      </button>
      <p role="status" aria-live="polite" className="text-center text-sm text-slate-800 dark:text-slate-200">
        {message}
      </p>
    </div>
  );
}
