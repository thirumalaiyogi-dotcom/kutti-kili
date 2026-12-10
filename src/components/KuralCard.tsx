"use client";

import { useState } from "react";
import type { Kural } from "@/lib/kural";
import type { useT } from "@/lib/useT";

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
  const W = 1080, H = 1920;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const family = getComputedStyle(document.body).fontFamily;
  await Promise.all([
    document.fonts.load(`700 60px ${family}`, "தமிழ்"),
    document.fonts.load(`400 40px ${family}`, "தமிழ்"),
  ]).catch(() => {});

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#2f8a4d");
  bg.addColorStop(1, "#174d2c");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  // kolam dots
  g.fillStyle = "rgba(255,255,255,0.08)";
  for (let y = 40; y < H; y += 80) for (let x = 40; x < W; x += 80) {
    g.beginPath();
    g.arc(x, y, 5, 0, Math.PI * 2);
    g.fill();
  }

  // Kili from the page, colours resolved
  const svg = document.querySelector("svg[data-kili]");
  if (svg) {
    const css = getComputedStyle(document.documentElement);
    const markup = svg.outerHTML
      .replace(/var\((--[\w-]+)\)/g, (_, v) => css.getPropertyValue(v).trim() || "#000")
      .replace(/class="[^"]*"/g, "")
      .replace(/^<svg([^>]*?)\s(width|height)="[^"]*"([^>]*?)\s(width|height)="[^"]*"/, "<svg$1$3")
      .replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="220"');
    const img = new Image();
    const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
    await new Promise<void>((res) => {
      img.onload = () => res();
      img.onerror = () => res();
      img.src = url;
    });
    if (img.complete && img.naturalWidth) g.drawImage(img, W / 2 - 170, 210, 340, 374);
    URL.revokeObjectURL(url);
  }

  g.textAlign = "center";
  g.fillStyle = "#efb02b";
  g.font = `700 46px ${family}`;
  g.fillText(lang === "ta" ? "இன்றைய குறள்" : "Thirukkural of the day", W / 2, 680);

  g.fillStyle = "#ffffff";
  g.font = `700 60px ${family}`;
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
  g.font = `400 42px ${family}`;
  for (const part of wrap(g, lang === "ta" ? kural.ta : kural.en, W - 200)) {
    g.fillText(part, W / 2, y);
    y += 64;
  }
  g.fillStyle = "rgba(255,255,255,0.7)";
  g.font = `600 36px ${family}`;
  g.fillText(`${lang === "ta" ? "குறள்" : "Kural"} ${kural.n}  ·  குட்டி கிளி`, W / 2, H - 120);

  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
  if (!blob) return "cancel";
  const file = new File([blob], `kural-${kural.n}.png`, { type: "image/png" });
  const text = `${kural.l1}\n${kural.l2}\n— ${lang === "ta" ? kural.ta : kural.en}`;
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return "shared";
    } catch {
      return "cancel";
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return "saved";
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (g.measureText(next).width > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}
