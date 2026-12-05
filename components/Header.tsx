import Link from "next/link";
import { APP_NAME } from "@/lib/config";
import { PreferencesDialog } from "./PreferencesDialog";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="flex items-center justify-between gap-2 py-3">
      <Link
        href="/"
        className="flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-base font-extrabold tracking-tight text-slate-900 ring-1 ring-black/5 backdrop-blur focus-visible:outline-2 focus-visible:outline-sky-600 dark:bg-slate-900/80 dark:text-white dark:ring-white/10"
      >
        <span aria-hidden="true">🧥</span>
        {APP_NAME}
      </Link>
      <div className="flex items-center gap-2">
        <PreferencesDialog />
        <ThemeToggle />
      </div>
    </header>
  );
}
