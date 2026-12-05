export function Warnings({ warnings, critical }: { warnings: string[]; critical: string[] }) {
  if (warnings.length === 0) return null;
  return (
    <ul className="space-y-2" aria-label="Uyarılar">
      {warnings.map((w) => {
        const isCritical = critical.includes(w);
        return (
          <li
            key={w}
            className={`flex gap-2 rounded-2xl px-3 py-2 text-sm font-medium ring-1 ${
              isCritical
                ? "bg-red-100 text-red-900 ring-red-300 dark:bg-red-950/70 dark:text-red-100 dark:ring-red-800"
                : "bg-amber-100 text-amber-950 ring-amber-300 dark:bg-amber-950/60 dark:text-amber-100 dark:ring-amber-800"
            }`}
          >
            <span aria-hidden="true">{isCritical ? "⛔" : "⚠️"}</span>
            <span>
              <span className="sr-only">{isCritical ? "Ciddi uyarı: " : "Uyarı: "}</span>
              {w}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
