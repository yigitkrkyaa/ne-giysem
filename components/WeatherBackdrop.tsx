import type { WeatherBackground } from "@/lib/weather-codes";

const GRADIENTS: Record<WeatherBackground | "home", string> = {
  home: "from-sky-200 via-cyan-100 to-amber-100 dark:from-slate-900 dark:via-sky-950 dark:to-slate-950",
  clear: "from-amber-200 via-orange-100 to-sky-300 dark:from-amber-950 dark:via-orange-950 dark:to-sky-950",
  cloudy: "from-slate-200 via-sky-100 to-slate-300 dark:from-slate-800 dark:via-slate-900 dark:to-sky-950",
  fog: "from-gray-200 via-slate-100 to-gray-300 dark:from-gray-800 dark:via-slate-900 dark:to-gray-900",
  rain: "from-slate-400 via-slate-300 to-blue-400 dark:from-slate-800 dark:via-slate-900 dark:to-blue-950",
  snow: "from-slate-100 via-sky-100 to-blue-200 dark:from-slate-800 dark:via-slate-900 dark:to-sky-950",
  storm: "from-slate-600 via-indigo-700 to-slate-800 dark:from-slate-900 dark:via-indigo-950 dark:to-black",
  night: "from-indigo-950 via-slate-900 to-blue-950 dark:from-black dark:via-slate-950 dark:to-indigo-950",
};

export function WeatherBackdrop({ kind }: { kind: WeatherBackground | "home" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 bg-linear-to-br transition-colors duration-700 ${GRADIENTS[kind]}`}
    />
  );
}
