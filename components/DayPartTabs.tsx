"use client";

import { useRef } from "react";

export interface TabOption {
  id: string;
  label: string;
}

export function DayPartTabs({
  options,
  value,
  onChange,
  panelId,
}: {
  options: TabOption[];
  value: string;
  onChange: (id: string) => void;
  panelId: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % options.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + options.length) % options.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = options.length - 1;
    else return;
    e.preventDefault();
    const opt = options[next];
    if (!opt) return;
    onChange(opt.id);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label="Günün bölümü" className="grid grid-flow-col gap-1 rounded-full bg-slate-200/80 p-1 dark:bg-slate-800/80">
      {options.map((opt, i) => {
        const selected = opt.id === value;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${opt.id}`}
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(opt.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`rounded-full px-2 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-sky-600 ${
              selected
                ? "bg-white text-slate-900 shadow dark:bg-slate-950 dark:text-white"
                : "text-slate-700 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-slate-900/60"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
