import { APP_NAME } from "@/lib/config";

export function Footer() {
  return (
    <footer className="relative z-10 px-4 pb-6 pt-2 text-center text-xs text-slate-700 dark:text-slate-300">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white/70 px-4 py-3 backdrop-blur dark:bg-slate-900/70">
        <p>
          Hava durumu verisi:{" "}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-2 hover:text-sky-700 dark:hover:text-sky-300"
          >
            Open-Meteo.com
          </a>{" "}
          (
          <a
            href="https://creativecommons.org/licenses/by/4.0/deed.tr"
            target="_blank"
            rel="noopener noreferrer license"
            className="underline underline-offset-2 hover:text-sky-700 dark:hover:text-sky-300"
          >
            CC BY 4.0
          </a>
          )
        </p>
        <p className="mt-1">{APP_NAME} · Konumun ve tercihlerin sadece tarayıcında saklanır.</p>
      </div>
    </footer>
  );
}
