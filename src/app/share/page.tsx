"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cardOpen } from "@/lib/premium";
import { UNLOCK_HREF } from "@/components/Lock";
import { todayKey } from "@/lib/store";
import { useT } from "@/lib/useT";
import { dailyReport, monthlyReport, weeklyReport } from "@/lib/report";
import { drawDayCard, drawMonthCard, drawWeekCard } from "@/lib/cards";
import { shareOrSave, toBlob } from "@/lib/cardCanvas";
import { Kili, type Wear } from "@/components/Kili";
import { CalmHeader } from "@/components/CalmHeader";
import { PrimaryButton } from "@/components/ui";

type Kind = "day" | "week" | "month";

export default function SharePage() {
  return (
    <Suspense fallback={<main className="min-h-dvh" />}>
      <Share />
    </Suspense>
  );
}

function Share() {
  const { t, lang, state } = useT();
  const params = useSearchParams();
  const first = params.get("k");
  const router = useRouter();
  const [kind, setKind] = useState<Kind>(first === "week" || (first === "month" && cardOpen(state, "month")) ? first : "day");
  const [showMood, setShowMood] = useState(false);
  const [showName, setShowName] = useState(true);
  const [preview, setPreview] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement | null>(null);

  const today = state ? todayKey(state) : "";
  const input = useMemo(() => (state ? { ...state, lang } : null), [state, lang]);

  useEffect(() => {
    if (!input) return;
    let gone = false;
    const o = { name: input.name, kiliName: input.kiliName || t.kiliDefault, showName, showMood, lang };
    const run = async () => {
      // wait a frame so the page's Kili is drawn
      await new Promise((r) => requestAnimationFrame(r));
      const c =
        kind === "day"
          ? await drawDayCard(dailyReport(input, today), t, o)
          : kind === "week"
            ? await drawWeekCard(weeklyReport(input, today), t, o)
            : await drawMonthCard(monthlyReport(input, today), t, o);
      if (gone) return;
      canvas.current = c;
      setPreview(c.toDataURL("image/png"));
    };
    void run();
    return () => {
      gone = true;
    };
  }, [input, kind, showMood, showName, lang, t, today]);

  if (!state) return <main className="min-h-dvh" />;

  const share = async () => {
    if (!canvas.current) return;
    setBusy(true);
    try {
      const blob = await toBlob(canvas.current);
      if (!blob) return;
      const r = await shareOrSave(blob, `kutti-kili-${kind}-${today}.png`, t.shareText);
      setMsg(r === "saved" ? t.shareSaved : null);
    } finally {
      setBusy(false);
    }
  };

  const tabs: [Kind, string][] = [
    ["day", t.tabDay],
    ["week", t.tabWeek],
    ["month", t.tabMonth],
  ];

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="flex items-start justify-between gap-2">
        <CalmHeader title={t.shareTitle} back={t.back2} href="/today" />
        <Kili size={56} mode="still" wear={state.wearing as Wear} className="mt-3 shrink-0" />
      </div>
      <p className="mt-1 text-ink-2">{t.shareBody}</p>

      <div className="mt-4 grid grid-cols-3 gap-1 rounded-full bg-surface-2 p-1" role="tablist" aria-label={t.shareTitle}>
        {tabs.map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={kind === k}
            onClick={() => { if (!cardOpen(state, k)) { router.push(UNLOCK_HREF); return; } setKind(k); setMsg(null); }}
            className={`min-h-11 rounded-full px-1 text-[0.92rem] font-semibold ${kind === k ? "bg-surface text-ink shadow-sm" : "text-ink-2"}`}
          >
            {label}{cardOpen(state, k) ? null : " 🔒"}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-4 aspect-[9/16] w-full max-w-[260px] overflow-hidden rounded-2xl bg-surface-2 shadow-md">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt={`${t.shareTitle}: ${tabs.find((x) => x[0] === kind)?.[1]}`} className="h-full w-full" />
        ) : (
          <p className="flex h-full items-center justify-center text-sm text-ink-2">{t.preparing}</p>
        )}
      </div>

      <div className="mt-4 grid gap-2">
        <Toggle label={t.showName} on={showName} set={setShowName} />
        <Toggle label={t.showMood} on={showMood} set={setShowMood} />
      </div>
      <p className="mt-2 text-sm text-ink-2">🔒 {t.privacyNote}</p>

      <PrimaryButton className="mt-4" disabled={!preview || busy} onClick={share}>
        {t.shareStatus}
      </PrimaryButton>
      {msg ? <p role="status" className="mt-2 text-center text-sm text-leaf">{msg}</p> : null}
    </main>
  );
}

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-surface px-4">
      <span className="text-base text-ink">{label}</span>
      <input type="checkbox" className="h-6 w-6 accent-[var(--leaf)]" checked={on} onChange={(e) => set(e.target.checked)} />
    </label>
  );
}
