"use client";

import { useState } from "react";

export function ShareButton({ title, text, url }: { title: string; text: string; url?: string }) {
  const [status, setStatus] = useState("");

  const share = async () => {
    const shareUrl = url ?? window.location.href;
    const data = { title, text, url: shareUrl };
    if (typeof navigator.share === "function" && (!navigator.canShare || navigator.canShare(data))) {
      try {
        await navigator.share(data);
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${shareUrl}`);
      setStatus("Kombin panoya kopyalandı.");
    } catch {
      setStatus("Kopyalanamadı; adres çubuğundaki linki paylaşabilirsin.");
    }
    setTimeout(() => setStatus(""), 3000);
  };

  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={share} className="btn-primary">
        <span aria-hidden="true">📤</span>
        Kombini paylaş
      </button>
      <span role="status" aria-live="polite" className="text-sm text-slate-700 dark:text-slate-300">
        {status}
      </span>
    </div>
  );
}
