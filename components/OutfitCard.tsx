import type { Outfit } from "@/lib/outfit";
import { Warnings } from "./Warnings";

const ACCESSORY_EMOJI: [RegExp, string][] = [
  [/şemsiye/i, "☂️"],
  [/atkı|boyunluk/i, "🧣"],
  [/eldiven/i, "🧤"],
  [/bere/i, "🧢"],
  [/şapka/i, "👒"],
  [/gözlük/i, "🕶️"],
  [/krem/i, "🧴"],
  [/çorap/i, "🧦"],
  [/su şişesi/i, "🚰"],
];

const accessoryEmoji = (item: string) => ACCESSORY_EMOJI.find(([re]) => re.test(item))?.[1] ?? "🎒";

function Row({ emoji, label, value }: { emoji: string; label: string; value: string }) {
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-slate-100/80 px-3 py-2.5 dark:bg-slate-800/70">
      <span aria-hidden="true" className="text-2xl leading-none">
        {emoji}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">{label}</p>
        <p className="font-medium break-words">{value}</p>
      </div>
    </li>
  );
}

export function OutfitCard({ outfit }: { outfit: Outfit }) {
  const { layers } = outfit;
  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold leading-snug">{outfit.summary}</p>
      <ul className="grid gap-2 sm:grid-cols-2" aria-label="Kombin parçaları">
        <Row emoji="👕" label="Üst" value={layers.top} />
        <Row emoji="👖" label="Alt" value={layers.bottom} />
        {layers.outer && <Row emoji="🧥" label="Dış giyim" value={layers.outer} />}
        <Row emoji="👟" label="Ayakkabı" value={layers.shoes} />
      </ul>
      {layers.accessories.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Yanına al
          </h3>
          <ul className="flex flex-wrap gap-2">
            {layers.accessories.map((a) => (
              <li key={a} className="rounded-full bg-sky-100 px-3 py-1 text-sm font-medium text-sky-950 dark:bg-sky-900/60 dark:text-sky-50">
                <span aria-hidden="true">{accessoryEmoji(a)} </span>
                {a}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Warnings warnings={outfit.warnings} critical={outfit.critical} />
      {outfit.tips.length > 0 && (
        <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300" aria-label="İpuçları">
          {outfit.tips.map((t) => (
            <li key={t} className="flex gap-2">
              <span aria-hidden="true">💡</span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
