"use client";

import { useEffect } from "react";
import { useLocalState } from "@/lib/store";
import { showReminder, syncPlan } from "@/lib/notify";
import { setSfxEnabled } from "@/lib/sfx";

/**
 * Keeps Kili's reminder plan fresh while the app is open, and shows the next one if the app
 * is still open at that time. When the app is closed, the service worker (and the calendar file) take over.
 */
export function ReminderClock() {
  const s = useLocalState();
  const today = s ? Object.keys(s.checkins).length + Object.keys(s.thanks).length : 0;
  const key = s
    ? [s.onboardedAt ? 1 : 0, s.remindersOn, s.morning, s.evening, s.lang, s.name, s.kiliName, today].join("|")
    : "";

  const sfxOn = s?.sfxOn ?? true;
  useEffect(() => {
    setSfxEnabled(sfxOn);
  }, [sfxOn]);

  useEffect(() => {
    if (!s || !s.onboardedAt) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let alive = true;
    syncPlan(s).then((plan) => {
      const next = plan[0];
      if (!alive || !next) return;
      const wait = next.at - Date.now();
      if (wait > 0 && wait < 24 * 3_600_000) timer = setTimeout(() => void showReminder(next), wait);
    });
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return null;
}
