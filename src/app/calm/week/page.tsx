"use client";

import { useState } from "react";
import Link from "next/link";
import { todayKey } from "@/lib/store";
import { useT } from "@/lib/useT";
import { weekInsight } from "@/lib/calm";
import { addDays, weekday } from "@/lib/dates";
import { MoodFace } from "@/components/MoodFace";
import { CalmHeader } from "@/components/CalmHeader";

export default function Week() {
  const { t, state } = useT();
  const [back, setBack] = useState(0);
  if (!state) return <main className="min-h-dvh" />;
  const today = todayKey(state);
  const end = addDays(today, -7 * back);
  const w = weekInsight(state, end);
  const maxGoals = Math.max(3, ...w.days.map((d) => d.goals));
  const dayName = (d: string) => t.weekdays[weekday(d)];
  const fmt = (d: string) => {
    const [, m, day] = d.split("-").map(Number);
    return `${day}/${m}`;
  };
  const feelings = t.feelings as Record<string, string>;

  const stats: [string, number][] = [
    [t.statCheckins, w.checkins],
    [t.statGoals, w.goals],
    [t.statThanks, w.thanks],
    [t.statCalm, w.calm],
  ];

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
      <CalmHeader title={t.insightsTitle} back={t.back2} />
      <p className="mt-1 text-ink-2 tabular-nums">{fmt(w.days[0].date)} – {fmt(end)}</p>

      <section className="mt-4 rounded-card bg-surface p-4" aria-label={t.avgMood}>
        <ol className="grid grid-cols-7 gap-1">
          {w.days.map((d) => (
            <li key={d.date} className="flex flex-col items-center gap-1.5">
              <span className="flex h-9 w-9 items-center justify-center">
                {d.mood ? <MoodFace mood={d.mood} size={34} /> : <span className="h-3 w-3 rounded-full bg-line" />}
              </span>
              <span className="flex h-16 w-3.5 items-end overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                <span className="w-full rounded-full bg-leaf" style={{ height: `${(d.goals / maxGoals) * 100}%` }} />
              </span>
              <span className={`text-xs font-medium ${d.date === today ? "text-leaf" : "text-ink-2"}`}>{dayName(d.date)}</span>
              <span className="sr-only">
                {d.mood ? t.moods[d.mood - 1] : "—"}, {t.statGoals} {d.goals}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <ul className="mt-3 grid grid-cols-2 gap-2">
        <li className="col-span-2 flex items-center gap-3 rounded-card bg-leaf-soft px-4 py-3">
          {w.avgMood ? <MoodFace mood={Math.round(w.avgMood)} size={40} /> : null}
          <span>
            <span className="block text-sm text-ink-2">{t.avgMood}</span>
            <span className="block text-lg font-bold text-ink">
              {w.avgMood ? `${t.moods[Math.round(w.avgMood) - 1]} · ${w.avgMood} / 5` : "—"}
            </span>
          </span>
        </li>
        {stats.map(([label, n]) => (
          <li key={label} className="rounded-card bg-surface px-4 py-3">
            <span className="block text-2xl font-bold tabular-nums text-ink">{n}</span>
            <span className="block text-sm text-ink-2">{label}</span>
          </li>
        ))}
      </ul>

      <section className="mt-4 grid gap-2 rounded-card border-2 border-line px-4 py-3 text-ink">
        {w.checkins === 0 ? <p>{t.noData}</p> : null}
        {w.topFeeling ? <p>{t.topFeeling(feelings[w.topFeeling] ?? w.topFeeling)}</p> : null}
        {w.bestDay ? <p>{t.bestDay(`${dayName(w.bestDay)} ${fmt(w.bestDay)}`)}</p> : null}
        {w.thanksLift !== null ? <p>{w.thanksLift > 0 ? t.thanksUp : t.thanksSame}</p> : null}
        <p className="font-medium text-leaf">{t.kindWeek}</p>
      </section>

      <Link href="/share?k=week" className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-leaf-soft font-semibold text-ink">
        {t.shareWeekLink}
      </Link>

      <div className="mt-4 flex justify-between gap-2">
        <button type="button" onClick={() => setBack(back + 1)} className="min-h-11 rounded-full px-3 text-base font-medium text-ink-2">
          {t.prevWeek}
        </button>
        {back > 0 ? (
          <button type="button" onClick={() => setBack(back - 1)} className="min-h-11 rounded-full px-3 text-base font-medium text-ink-2">
            {t.nextWeek}
          </button>
        ) : null}
      </div>
    </main>
  );
}
