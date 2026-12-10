"use client";

import { todayKey } from "@/lib/store";
import { useT } from "@/lib/useT";
import { activeFestival, upcomingFestivals } from "@/lib/festivals";
import { BottomNav } from "@/components/BottomNav";

const MONTHS_TA = ["ஜன", "பிப்", "மார்", "ஏப்", "மே", "ஜூன்", "ஜூலை", "ஆக", "செப்", "அக்", "நவ", "டிச"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Festivals() {
  const { t, lang, state } = useT();
  if (!state) return <main className="min-h-dvh" />;
  const today = todayKey(state);
  const now = activeFestival(today);
  const list = upcomingFestivals(today);
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <h1 className="mt-2 text-[1.6rem] font-bold tracking-tight text-ink">{t.festivalsTitle}</h1>
      <p className="mt-1 text-ink-2">{t.festivalsBody}</p>
      <ul className="mt-5 grid gap-2.5">
        {list.map((f) => {
          const [, m, d] = f.date.split("-").map(Number);
          const active = now?.key === f.key;
          return (
            <li key={f.key} className={`flex items-center gap-4 rounded-card border-2 px-4 py-3 ${active ? "border-turmeric bg-turmeric-soft" : "border-line bg-surface"}`}>
              <div className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-surface-2 py-1.5">
                <span className="text-xl font-bold tabular-nums text-ink">{d}</span>
                <span className="text-[0.7rem] font-medium text-ink-2">{(lang === "ta" ? MONTHS_TA : MONTHS_EN)[m - 1]}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-2 text-[1.05rem] font-bold text-ink">
                  {lang === "ta" ? f.ta : f.en}
                  <span className={`text-xs font-semibold ${active ? "text-kumkum" : "text-ink-2"}`}>{t.inDays(active ? 0 : f.inDays)}</span>
                </p>
                <p className="text-sm text-ink-2">
                  {f.goal.emoji} {lang === "ta" ? f.goal.ta : f.goal.en}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      <BottomNav />
    </main>
  );
}
