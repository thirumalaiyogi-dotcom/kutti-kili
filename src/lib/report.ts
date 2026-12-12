/**
 * Daily, weekly and monthly reports for the share cards (Phase 6). Pure, so they can be tested.
 * Kind by design: reports count what was done and never point at what was missed.
 */
import { addDays, daysBetween, weekday } from "./dates.ts";
import { templateByKey } from "./goals.ts";
import { FESTIVALS } from "./festivals.ts";
import { stageFor, type CheckIn, type Stage } from "./loop.ts";

type Lang = "ta" | "en";

export type ReportInput = {
  lang: Lang;
  goals: string[];
  tasks: { id: string; title: string; emoji: string; date: string | null }[];
  done: Record<string, string[]>;
  checkins: Record<string, CheckIn>;
  thanks: Record<string, string>;
  calmLog: Record<string, number>;
  focusDone: Record<string, number>;
  postcards: string[];
  daysShownUp: number;
};

export type GoalLine = { emoji: string; title: string };

/** Turn a stored goal id ("tpl:water", "task:123", "fest:pongal-2027") into a line to show. */
export function goalLine(id: string, s: Pick<ReportInput, "lang" | "tasks">): GoalLine | null {
  const [kind, key] = [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)];
  if (kind === "tpl") {
    const g = templateByKey(key);
    return g ? { emoji: g.emoji, title: s.lang === "ta" ? g.ta : g.en } : null;
  }
  if (kind === "task") {
    const t = s.tasks.find((x) => x.id === key);
    return t ? { emoji: t.emoji, title: t.title } : null;
  }
  if (kind === "fest") {
    const f = FESTIVALS.find((x) => x.key === key);
    return f ? { emoji: f.goal.emoji, title: s.lang === "ta" ? f.goal.ta : f.goal.en } : null;
  }
  return null;
}

/** A day counts as "showed up" if any goal was done or there was a check-in or a thanks. */
export function showedUp(s: Pick<ReportInput, "done" | "checkins" | "thanks">, day: string): boolean {
  return (s.done[day] ?? []).length > 0 || Boolean(s.checkins[day]) || Boolean(s.thanks[day]);
}

export type DailyReport = {
  date: string;
  done: GoalLine[];
  planned: number;
  mood: number | null;
  thanked: boolean;
  calm: number;
  focus: number;
  stage: Stage;
};

export function dailyReport(s: ReportInput, day: string): DailyReport {
  const ids = s.done[day] ?? [];
  const done = ids.map((id) => goalLine(id, s)).filter((g): g is GoalLine => Boolean(g));
  const planned = s.goals.length + s.tasks.filter((t) => t.date === null || t.date === day).length;
  return {
    date: day,
    done,
    planned: Math.max(planned, done.length),
    mood: s.checkins[day]?.mood ?? null,
    thanked: Boolean(s.thanks[day]),
    calm: s.calmLog[day] ?? 0,
    focus: s.focusDone[day] ?? 0,
    stage: stageFor(s.daysShownUp),
  };
}

export type WeeklyReport = {
  start: string;
  end: string;
  days: { date: string; goals: number; mood: number | null; here: boolean }[];
  goals: number;
  daysHere: number;
  thanks: number;
  calm: number;
  avgMood: number | null;
};

/** Seven days ending on `end`. */
export function weeklyReport(s: ReportInput, end: string): WeeklyReport {
  const days = Array.from({ length: 7 }, (_, i) => addDays(end, i - 6)).map((date) => ({
    date,
    goals: (s.done[date] ?? []).length,
    mood: s.checkins[date]?.mood ?? null,
    here: showedUp(s, date),
  }));
  const moods = days.map((d) => d.mood).filter((m): m is number => m !== null);
  return {
    start: days[0].date,
    end,
    days,
    goals: days.reduce((n, d) => n + d.goals, 0),
    daysHere: days.filter((d) => d.here).length,
    thanks: days.filter((d) => s.thanks[d.date]).length,
    calm: days.reduce((n, d) => n + (s.calmLog[d.date] ?? 0), 0),
    avgMood: moods.length ? Math.round((moods.reduce((a, b) => a + b, 0) / moods.length) * 10) / 10 : null,
  };
}

export type MonthlyReport = {
  year: number;
  month: number; // 1-12
  /** blank cells before day 1, Monday-first */
  lead: number;
  days: { date: string; here: boolean; goals: number; future: boolean }[];
  daysHere: number;
  goals: number;
  thanks: number;
  /** postcards Kili brought this month can't be dated yet, so this is the total so far */
  postcards: number;
};

export function monthlyReport(s: ReportInput, today: string): MonthlyReport {
  const [year, month] = today.split("-").map(Number);
  const first = `${year}-${String(month).padStart(2, "0")}-01`;
  const nextFirst = month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const count = daysBetween(first, nextFirst);
  const days = Array.from({ length: count }, (_, i) => {
    const date = addDays(first, i);
    return { date, here: showedUp(s, date), goals: (s.done[date] ?? []).length, future: date > today };
  });
  return {
    year,
    month,
    lead: (weekday(first) + 6) % 7,
    days,
    daysHere: days.filter((d) => d.here).length,
    goals: days.reduce((n, d) => n + d.goals, 0),
    thanks: days.filter((d) => s.thanks[d.date]).length,
    postcards: s.postcards.length,
  };
}

/**
 * Kili's headline for a card. Always warm: counts what happened, never what didn't.
 * Returns a key into the strings so the wording stays in i18n.
 */
export function headlineKey(kind: "day" | "week" | "month", n: number): "hlNone" | "hlSome" | "hlLots" {
  const lots = kind === "day" ? 3 : kind === "week" ? 5 : 15;
  if (n === 0) return "hlNone";
  return n >= lots ? "hlLots" : "hlSome";
}
