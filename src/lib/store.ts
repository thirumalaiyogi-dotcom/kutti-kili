"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "./i18n";
import type { LoopState } from "./loop";
import { toDateKey, addDays } from "./dates";

export type Role = "student" | "working" | "business" | "home";

/** A goal the user added with "+ சேர்". date null = every day. */
export type CustomTask = { id: string; title: string; emoji: string; date: string | null; time: string | null };

export type LocalState = LoopState & {
  version: 1;
  lang: Lang;
  name: string;
  role: Role | null;
  kiliName: string;
  hatched: boolean;
  goals: string[]; // template keys, in order
  morning: string; // "HH:MM"
  evening: string;
  remindersOn: boolean;
  onboardedAt: string | null;
  tasks: CustomTask[];
  /** testing aid: pretend today is N days later */
  dayOffset: number;
};

export const DEFAULT_STATE: LocalState = {
  version: 1,
  lang: "ta",
  name: "",
  role: null,
  kiliName: "",
  hatched: false,
  goals: [],
  morning: "07:30",
  evening: "21:00",
  remindersOn: true,
  onboardedAt: null,
  grains: 0,
  bowlSize: 10,
  done: {},
  checkins: {},
  thanks: {},
  journey: null,
  postcards: [],
  journeysDone: 0,
  journeyNotes: {},
  daysShownUp: 0,
  lastShownUp: null,
  tasks: [],
  dayOffset: 0,
};

export function todayKey(s: Pick<LocalState, "dayOffset">): string {
  return addDays(toDateKey(new Date()), s.dayOffset);
}

/** Replace the whole state through a function (for the loop helpers). */
export function updateState(fn: (s: LocalState) => LocalState) {
  setState(fn(read()));
}

const KEY = "kutti-kili:v1";
const listeners = new Set<() => void>();
let cache: LocalState | null = null;

function read(): LocalState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? { ...DEFAULT_STATE, ...JSON.parse(raw) } : DEFAULT_STATE;
  } catch {
    cache = DEFAULT_STATE;
  }
  return cache!;
}

export function setState(patch: Partial<LocalState>) {
  cache = { ...read(), ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* storage full or private mode: keep in memory */
  }
  document.documentElement.lang = cache.lang;
  listeners.forEach((l) => l());
}

export function resetState() {
  cache = DEFAULT_STATE;
  window.localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns null on the server and during hydration, then the saved state. */
export function useLocalState(): LocalState | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
