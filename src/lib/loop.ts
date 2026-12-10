/**
 * The core loop, as pure functions so it can be unit tested.
 * Rules:
 *  - Every goal ticked today = 1 grain. Morning check-in and night thanks = 1 grain each.
 *  - Unticking takes the grain back (never below 0). Nothing else ever takes grains.
 *  - When the bowl is full and Kili is home, Kili leaves on a journey and the bowl empties.
 *  - Kili comes back the next morning (any later day) with a story and a postcard.
 *  - Kili's stage grows on days the user showed up, never on streaks. Missed days cost nothing.
 */
import { nextPlace } from "./places.ts";
import { daysBetween } from "./dates.ts";

export type Stage = "chick" | "young" | "grown" | "wise";

export type Journey = { placeKey: string; leftOn: string; status: "flying" | "returned" };

export type CheckIn = { mood: number; feelings: string[]; note: string };

export type LoopState = {
  grains: number;
  /** saved grains to spend in the shop: +1 for every grain earned */
  wallet: number;
  bowlSize: number;
  /** date -> ids of goals done that day */
  done: Record<string, string[]>;
  checkins: Record<string, CheckIn>;
  thanks: Record<string, string>;
  journey: Journey | null;
  postcards: string[];
  journeysDone: number;
  /** answers to journey questions, by place key */
  journeyNotes: Record<string, string>;
  daysShownUp: number;
  lastShownUp: string | null;
};

export const STAGE_THRESHOLDS: [Stage, number][] = [
  ["wise", 30],
  ["grown", 10],
  ["young", 3],
  ["chick", 0],
];

export function stageFor(daysShownUp: number): Stage {
  return STAGE_THRESHOLDS.find(([, n]) => daysShownUp >= n)![0];
}

function showUp<S extends LoopState>(s: S, today: string): S {
  if (s.lastShownUp === today) return s;
  return { ...s, daysShownUp: s.daysShownUp + 1, lastShownUp: today };
}

function addGrain<S extends LoopState>(s: S, today: string): S {
  const grains = Math.min(s.bowlSize, s.grains + 1);
  let next = { ...s, grains, wallet: s.wallet + 1 };
  if (grains >= s.bowlSize && !s.journey) {
    const place = nextPlace(s.postcards, s.journeysDone);
    next = { ...next, grains: 0, journey: { placeKey: place.key, leftOn: today, status: "flying" } };
  }
  return next;
}

export function isDone(s: LoopState, goalId: string, today: string): boolean {
  return (s.done[today] ?? []).includes(goalId);
}

/** Tick or untick a goal for today. Returns the new state and whether Kili just left. */
export function toggleGoal<S extends LoopState>(s: S, goalId: string, today: string): { state: S; leftOnJourney: boolean } {
  const list = s.done[today] ?? [];
  if (list.includes(goalId)) {
    const state = {
      ...s,
      done: { ...s.done, [today]: list.filter((g) => g !== goalId) },
      grains: Math.max(0, s.grains - 1),
      wallet: Math.max(0, s.wallet - 1),
    };
    return { state, leftOnJourney: false };
  }
  let state = { ...s, done: { ...s.done, [today]: [...list, goalId] } };
  state = showUp(state, today);
  const before = state.journey;
  state = addGrain(state, today);
  return { state, leftOnJourney: !before && !!state.journey };
}

export function saveCheckIn<S extends LoopState>(s: S, today: string, c: CheckIn): S {
  const first = !s.checkins[today];
  let next = { ...s, checkins: { ...s.checkins, [today]: c } };
  if (first) next = addGrain(showUp(next, today), today);
  return next;
}

export function saveThanks<S extends LoopState>(s: S, today: string, text: string): S {
  const first = !(today in s.thanks);
  let next = { ...s, thanks: { ...s.thanks, [today]: text } };
  if (first) next = addGrain(showUp(next, today), today);
  return next;
}

/** Called when the app opens: a journey that left on an earlier day has returned. */
export function settleJourney<S extends LoopState>(s: S, today: string): S {
  if (s.journey?.status === "flying" && daysBetween(s.journey.leftOn, today) >= 1) {
    return { ...s, journey: { ...s.journey, status: "returned" } };
  }
  return s;
}

/** The user has read the story card: collect the postcard and Kili is home again. */
export function finishJourney<S extends LoopState>(s: S, note: string): S {
  if (s.journey?.status !== "returned") return s;
  const key = s.journey.placeKey;
  return {
    ...s,
    journey: null,
    journeysDone: s.journeysDone + 1,
    postcards: s.postcards.includes(key) ? s.postcards : [...s.postcards, key],
    journeyNotes: note.trim() ? { ...s.journeyNotes, [key]: note.trim() } : s.journeyNotes,
  };
}

/** Days since the user last showed up (0 = today, null = never). Used only for kind words. */
export function daysAway(s: LoopState, today: string): number | null {
  return s.lastShownUp ? daysBetween(s.lastShownUp, today) : null;
}
