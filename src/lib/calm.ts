/**
 * Calm tools logic (Phase 4), kept pure so it can be unit tested.
 */
import { addDays, daysBetween } from "./dates.ts";
import type { CheckIn } from "./loop.ts";

/* ---------- breathing ---------- */

export type BreathPhase = "in" | "hold" | "out";
export type BreathPattern = { key: string; in: number; hold: number; out: number };

/** Gentle default: 4 in, 2 hold, 6 out (long out-breath calms). */
export const PATTERNS: BreathPattern[] = [
  { key: "calm", in: 4, hold: 2, out: 6 },
  { key: "sleep", in: 4, hold: 7, out: 8 },
  { key: "even", in: 4, hold: 4, out: 4 },
];

export function cycleLength(p: BreathPattern): number {
  return p.in + p.hold + p.out;
}

/** Where we are `t` seconds into the session. */
export function breathAt(p: BreathPattern, t: number): { phase: BreathPhase; left: number; cycle: number } {
  const len = cycleLength(p);
  const cycle = Math.floor(t / len);
  const x = t - cycle * len;
  if (x < p.in) return { phase: "in", left: Math.ceil(p.in - x), cycle };
  if (x < p.in + p.hold) return { phase: "hold", left: Math.ceil(p.in + p.hold - x), cycle };
  return { phase: "out", left: Math.ceil(len - x), cycle };
}

/** Whole cycles that fit in the chosen minutes (at least 1). */
export function cyclesFor(p: BreathPattern, minutes: number): number {
  return Math.max(1, Math.round((minutes * 60) / cycleLength(p)));
}

/* ---------- focus timer (Pomodoro) ---------- */

export type FocusTimer = {
  kind: "focus" | "break";
  /** epoch ms when this block ends; null while paused */
  endsAt: number | null;
  /** ms left, kept while paused */
  leftMs: number;
  focusMin: number;
  breakMin: number;
};

export function startFocus(focusMin: number, breakMin: number, now: number): FocusTimer {
  const leftMs = focusMin * 60_000;
  return { kind: "focus", endsAt: now + leftMs, leftMs, focusMin, breakMin };
}

export function timeLeft(t: FocusTimer, now: number): number {
  return t.endsAt === null ? t.leftMs : Math.max(0, t.endsAt - now);
}

export function pause(t: FocusTimer, now: number): FocusTimer {
  return t.endsAt === null ? t : { ...t, endsAt: null, leftMs: timeLeft(t, now) };
}

export function resume(t: FocusTimer, now: number): FocusTimer {
  return t.endsAt !== null ? t : { ...t, endsAt: now + t.leftMs };
}

/** When a block runs out: focus -> break (and one focus is counted), break -> focus. */
export function nextBlock(t: FocusTimer, now: number): { timer: FocusTimer; finishedFocus: boolean } {
  if (t.kind === "focus") {
    const leftMs = t.breakMin * 60_000;
    return { timer: { ...t, kind: "break", endsAt: now + leftMs, leftMs }, finishedFocus: true };
  }
  const leftMs = t.focusMin * 60_000;
  return { timer: { ...t, kind: "focus", endsAt: now + leftMs, leftMs }, finishedFocus: false };
}

export function mmss(ms: number): string {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/* ---------- exams ---------- */

export type Exam = { id: string; name: string; date: string };

/** Exams from today on, soonest first, with days left. Past exams drop off. */
export function upcomingExams(exams: Exam[], today: string): (Exam & { daysLeft: number })[] {
  return exams
    .map((e) => ({ ...e, daysLeft: daysBetween(today, e.date) }))
    .filter((e) => e.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft || a.name.localeCompare(b.name));
}

/* ---------- weekly insights ---------- */

export type DayInsight = { date: string; mood: number | null; goals: number; thanks: boolean; calm: number };

export type WeekInsight = {
  days: DayInsight[];
  avgMood: number | null;
  checkins: number;
  goals: number;
  thanks: number;
  calm: number;
  topFeeling: string | null;
  /** date of the best mood day, if any check-in */
  bestDay: string | null;
  /** mood on days after a night thanks minus other days (null when too few days to compare) */
  thanksLift: number | null;
};

type InsightInput = {
  checkins: Record<string, CheckIn>;
  done: Record<string, string[]>;
  thanks: Record<string, string>;
  calmLog: Record<string, number>;
};

/** Seven days ending on `end` (inclusive). */
export function weekInsight(s: InsightInput, end: string): WeekInsight {
  const days: DayInsight[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(end, -i);
    days.push({
      date,
      mood: s.checkins[date]?.mood ?? null,
      goals: (s.done[date] ?? []).length,
      thanks: Boolean(s.thanks[date]),
      calm: s.calmLog[date] ?? 0,
    });
  }
  const moods = days.filter((d) => d.mood !== null) as (DayInsight & { mood: number })[];
  const avgMood = moods.length ? Math.round((moods.reduce((n, d) => n + d.mood, 0) / moods.length) * 10) / 10 : null;

  const counts = new Map<string, number>();
  for (const d of days) for (const f of s.checkins[d.date]?.feelings ?? []) counts.set(f, (counts.get(f) ?? 0) + 1);
  let topFeeling: string | null = null;
  let top = 0;
  for (const [f, n] of counts) if (n > top) [topFeeling, top] = [f, n];

  let bestDay: string | null = null;
  let best = 0;
  for (const d of moods) if (d.mood > best) [bestDay, best] = [d.date, d.mood];

  // Mood on days after a night thanks vs other days (needs at least 2 of each to say anything).
  const after: number[] = [];
  const other: number[] = [];
  for (const d of moods) (s.thanks[addDays(d.date, -1)] ? after : other).push(d.mood);
  const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const thanksLift = after.length >= 2 && other.length >= 2 ? Math.round((avg(after) - avg(other)) * 10) / 10 : null;

  return {
    days,
    avgMood,
    checkins: moods.length,
    goals: days.reduce((n, d) => n + d.goals, 0),
    thanks: days.filter((d) => d.thanks).length,
    calm: days.reduce((n, d) => n + d.calm, 0),
    topFeeling,
    bestDay,
    thanksLift,
  };
}

/* ---------- gentle safety check ---------- */

/**
 * Words that suggest someone may be thinking of hurting themselves.
 * This never blocks anything: it only shows the help card with a phone number.
 */
const SAFETY_WORDS = [
  "suicide", "kill myself", "end my life", "want to die", "self harm", "self-harm", "hurt myself", "no reason to live",
  "தற்கொலை", "சாக வேண்டும்", "சாகணும்", "சாகப் போறேன்", "செத்துப் போகணும்", "செத்துடலாம்", "உயிரை விட", "வாழ பிடிக்கல", "வாழ விருப்பமில்லை",
];

export function needsHelpCard(text: string): boolean {
  const t = text.toLowerCase();
  return SAFETY_WORDS.some((w) => t.includes(w));
}
