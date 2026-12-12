"use client";

import { useState } from "react";
import type { Kural } from "@/lib/kural";
import type { useT } from "@/lib/useT";
import { H, THEMES, W, drawKili, newCard, shareOrSave, toBlob, wrap } from "@/lib/cardCanvas";

type T = ReturnType<typeof useT>["t"];

export function KuralCard({ t, lang, kural }: { t: T; lang: "ta" | "en"; kural: Kural }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <section className="rounded-card border-2 border-line bg-surface px-4 py-4" aria-labelledby="kural-title">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="kural-title" className="text-base font-bold text-ink">{t.kuralTitle}</h2>
        <span className="text-xs text-ink-2">{t.kuralNo(kural.n)}</span>
      </div>
      <blockquote lang="ta" className="mt-2 border-l-4 border-turmeric pl-3 text-[1.08rem] font-semibold leading-relaxed text-ink">
        <p>{kural.l1}</p>
        <p>{kural.l2}</p>
      </blockquote>
      <p className="mt-2 text-[0.98rem] text-ink-2">
        <span className="sr-only">{t.meaning}: </span>
        {lang === "ta" ? kural.ta : kural.en}
      </p>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            const r = await shareKural(kural, lang);
            setMsg(r === "saved" ? t.shareSaved : null);
          } finally {
            setBusy(false);
          }
        }}
        className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1f7a4a] px-4 text-base font-semibold text-white disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.4-5.6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 5 5 0 0 0 1 2.6 11 11 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.3-.2z" />
        </svg>
        {t.shareStatus}
      </button>
      {msg ? <p role="status" className="mt-2 text-center text-sm text-leaf">{msg}</p> : null}
    </section>
  );
}

/** Draw a 1080x1920 (9:16) status card and share it, or save it. */
async function shareKural(kural: Kural, lang: "ta" | "en"): Promise<"shared" | "saved" | "cancel"> {
  const { c, g, font } = await newCard(THEMES.day);
  await drawKili(g, W / 2 - 170, 210, 340);

  g.fillStyle = "#efb02b";
  g.font = font(700, 46);
  g.fillText(lang === "ta" ? "இன்றைய குறள்" : "Thirukkural of the day", W / 2, 680);

  g.fillStyle = "#ffffff";
  g.font = font(700, 60);
  let y = 820;
  for (const line of [kural.l1, kural.l2]) {
    for (const part of wrap(g, line, W - 160)) {
      g.fillText(part, W / 2, y);
      y += 92;
    }
  }
  g.fillStyle = "rgba(255,255,255,0.35)";
  g.fillRect(W / 2 - 60, y, 120, 4);
  y += 90;
  g.fillStyle = "#e9f5ec";
  g.font = font(400, 42);
  for (const part of wrap(g, lang === "ta" ? kural.ta : kural.en, W - 200)) {
    g.fillText(part, W / 2, y);
    y += 64;
  }
  g.fillStyle = "rgba(255,255,255,0.7)";
  g.font = font(600, 36);
  g.fillText(`${lang === "ta" ? "குறள்" : "Kural"} ${kural.n}  ·  குட்டி கிளி`, W / 2, H - 120);

  const blob = await toBlob(c);
  if (!blob) return "cancel";
  return shareOrSave(blob, `kural-${kural.n}.png`, `${kural.l1}\n${kural.l2}\n— ${lang === "ta" ? kural.ta : kural.en}`);
}
