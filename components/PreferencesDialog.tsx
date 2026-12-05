"use client";

import { useRef } from "react";
import { ACTIVITY_OPTIONS, SENSITIVITY_OPTIONS, type Activity, type Sensitivity } from "@/lib/outfit-rules";
import type { Preferences } from "@/lib/storage";
import { useApp } from "./Providers";

const THEME_OPTIONS: Record<Preferences["theme"], string> = {
  system: "Sistem",
  light: "Açık",
  dark: "Koyu",
};

function RadioGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string; emoji?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="mt-4">
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-center gap-2 rounded-2xl px-3 py-2 text-sm ring-1 ring-slate-300 has-[:checked]:bg-sky-100 has-[:checked]:ring-2 has-[:checked]:ring-sky-600 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sky-600 dark:ring-slate-600 dark:has-[:checked]:bg-sky-900/60 dark:has-[:checked]:ring-sky-400"
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            {opt.emoji && <span aria-hidden="true">{opt.emoji}</span>}
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function PreferencesDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const { preferences, setPreferences } = useApp();

  return (
    <>
      <button
        type="button"
        className="btn-ghost h-10"
        onClick={() => ref.current?.showModal()}
        aria-haspopup="dialog"
      >
        <span aria-hidden="true">⚙️</span>
        <span>Tercihler</span>
      </button>
      <dialog
        ref={ref}
        aria-labelledby="prefs-title"
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-3xl bg-white p-5 text-slate-900 shadow-2xl backdrop:bg-black/40 dark:bg-slate-900 dark:text-slate-100"
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <div className="flex items-center justify-between">
          <h2 id="prefs-title" className="text-lg font-bold">
            Kişisel tercihler
          </h2>
          <button
            type="button"
            className="btn-ghost h-9 w-9 !p-0"
            onClick={() => ref.current?.close()}
            aria-label="Kapat"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Öneriler bu seçimlere göre uyarlanır. Tercihlerin sadece bu tarayıcıda saklanır.
        </p>
        <RadioGroup<Sensitivity>
          legend="Sıcaklık hassasiyeti"
          name="sensitivity"
          value={preferences.sensitivity}
          options={(Object.keys(SENSITIVITY_OPTIONS) as Sensitivity[]).map((k) => ({
            value: k,
            label: SENSITIVITY_OPTIONS[k].label,
          }))}
          onChange={(sensitivity) => setPreferences({ sensitivity })}
        />
        <RadioGroup<Activity>
          legend="Bugün ne yapacaksın?"
          name="activity"
          value={preferences.activity}
          options={(Object.keys(ACTIVITY_OPTIONS) as Activity[]).map((k) => ({
            value: k,
            label: ACTIVITY_OPTIONS[k].label,
            emoji: ACTIVITY_OPTIONS[k].emoji,
          }))}
          onChange={(activity) => setPreferences({ activity })}
        />
        <RadioGroup<Preferences["theme"]>
          legend="Tema"
          name="theme"
          value={preferences.theme}
          options={(Object.keys(THEME_OPTIONS) as Preferences["theme"][]).map((k) => ({
            value: k,
            label: THEME_OPTIONS[k],
          }))}
          onChange={(theme) => setPreferences({ theme })}
        />
        <div className="mt-5 flex justify-end">
          <button type="button" className="btn-primary" onClick={() => ref.current?.close()}>
            Tamam
          </button>
        </div>
      </dialog>
    </>
  );
}
