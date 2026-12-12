"use client";

import { planReminders, type Reminder, type ReminderInput } from "./reminders";

export type NotifyStatus = "none" | "default" | "granted" | "denied";

/** The service worker reads the plan and the shown list from here when the browser wakes it. */
const CACHE = "kili-reminders";
const PLAN = "/__kili/plan.json";
const SHOWN = "/__kili/shown.json";

export function notifyStatus(): NotifyStatus {
  if (typeof window === "undefined" || !("Notification" in window)) return "none";
  return Notification.permission as NotifyStatus;
}

export async function askNotify(): Promise<NotifyStatus> {
  if (notifyStatus() === "none") return "none";
  try {
    return (await Notification.requestPermission()) as NotifyStatus;
  } catch {
    return notifyStatus();
  }
}

async function readJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const c = await caches.open(CACHE);
    const r = await c.match(path);
    return r ? ((await r.json()) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson(path: string, data: unknown) {
  try {
    const c = await caches.open(CACHE);
    await c.put(path, new Response(JSON.stringify(data), { headers: { "content-type": "application/json" } }));
  } catch {
    /* no Cache Storage (private mode) */
  }
}

/** Save the next two days' reminders for the service worker and ask the browser to wake it now and then. */
export async function syncPlan(input: ReminderInput): Promise<Reminder[]> {
  const plan = planReminders(input, new Date(), 2);
  if ("caches" in window) await writeJson(PLAN, plan);
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    const ps = (reg as unknown as { periodicSync?: { register(tag: string, o: { minInterval: number }): Promise<void> } })?.periodicSync;
    if (ps && input.remindersOn) await ps.register("kili-reminders", { minInterval: 60 * 60 * 1000 });
  } catch {
    /* periodic sync needs an installed app on Chrome; fine to skip */
  }
  return plan;
}

/** Show one reminder now (used when the app is open at the time, and for the test button). */
export async function showReminder(r: Pick<Reminder, "id" | "title" | "body" | "url">, markShown = true) {
  if (notifyStatus() !== "granted") return false;
  if (markShown && "caches" in window) {
    const shown = await readJson<string[]>(SHOWN, []);
    if (shown.includes(r.id)) return false;
    await writeJson(SHOWN, [...shown, r.id].slice(-20));
  }
  const opts = { body: r.body, tag: r.id, icon: "/icons/icon-192.png", badge: "/icons/icon-192.png", data: { url: r.url }, lang: document.documentElement.lang };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) await reg.showNotification(r.title, opts);
    else new Notification(r.title, opts);
    return true;
  } catch {
    return false;
  }
}
