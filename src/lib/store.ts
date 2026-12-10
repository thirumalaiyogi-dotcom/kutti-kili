"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "./i18n";

export type Role = "student" | "working" | "business" | "home";

export type LocalState = {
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
  grains: number;
  bowlSize: number;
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
};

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
