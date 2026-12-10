/**
 * Friends, vibes and the family nest (Phase 5), as pure functions.
 * The server version lives in supabase/migrations/20261210010000_friends_nest.sql.
 * Until a server is connected, the app runs this locally with clearly marked sample friends.
 */
import { addDays, weekday } from "./dates.ts";
import type { Stage } from "./loop.ts";

export const VIBES = ["kalakku", "saapitiya", "proud", "rest", "with_you", "well_done"] as const;
export type VibeKey = (typeof VIBES)[number];
export const VIBE_EMOJI: Record<VibeKey, string> = {
  kalakku: "🔥", saapitiya: "🍚", proud: "🌟", rest: "😴", with_you: "🤗", well_done: "👏",
};

export type Friend = {
  id: string;
  name: string;
  kiliName: string;
  stage: Stage;
  wear: Record<string, string>;
  status: "accepted" | "incoming" | "sent";
  /** date keys the friend showed up (sample data only; the server sends just "today") */
  hereOn: string[];
  /** goals done by day, only known for nest members */
  goals: Record<string, number>;
  sample?: boolean;
};

/** Friends' Kilis are drawn a little bigger as they grow. */
export const STAGE_SIZE: Record<Stage, number> = { chick: 44, young: 52, grown: 58, wise: 62 };

export type Vibe = { id: string; from: string; key: VibeKey; at: number; seen: boolean };

export type Nest = { name: string; code: string; weeklyGoal: number; members: string[]; sample?: boolean };

export type SocialState = {
  myCode: string;
  friends: Friend[];
  vibesIn: Vibe[];
  /** "friendId|date" -> vibe keys sent that day */
  vibesSent: Record<string, VibeKey[]>;
  nest: Nest | null;
};

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I

export function makeCode(rand: () => number = Math.random): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += CODE_CHARS[Math.floor(rand() * CODE_CHARS.length)];
  return s;
}

/** Accepts "kili-ab12cd", "AB12CD", " ab 12 cd " ... Returns the 6 letters or null. */
export function normaliseCode(input: string): string | null {
  const s = input.toUpperCase().replace(/^\s*KILI[-\s]*/, "").replace(/[^A-Z0-9]/g, "");
  return /^[A-Z0-9]{6}$/.test(s) ? s : null;
}

export function prettyCode(code: string): string {
  return `KILI-${code}`;
}

/* ---------- friends ---------- */

export function acceptFriend<S extends SocialState>(s: S, id: string): S {
  return { ...s, friends: s.friends.map((f) => (f.id === id ? { ...f, status: "accepted" as const } : f)) };
}

export function removeFriend<S extends SocialState>(s: S, id: string): S {
  return {
    ...s,
    friends: s.friends.filter((f) => f.id !== id),
    nest: s.nest ? { ...s.nest, members: s.nest.members.filter((m) => m !== id) } : null,
  };
}

/* ---------- vibes ---------- */

/** Each vibe can go to the same friend once a day, so nobody gets flooded. */
export function canSend(s: SocialState, friendId: string, key: VibeKey, today: string): boolean {
  return !(s.vibesSent[`${friendId}|${today}`] ?? []).includes(key);
}

export function sendVibe<S extends SocialState>(s: S, friendId: string, key: VibeKey, today: string): S {
  if (!canSend(s, friendId, key, today)) return s;
  const k = `${friendId}|${today}`;
  return { ...s, vibesSent: { ...s.vibesSent, [k]: [...(s.vibesSent[k] ?? []), key] } };
}

export function receiveVibe<S extends SocialState>(s: S, v: Vibe): S {
  // keep the latest 50
  return { ...s, vibesIn: [v, ...s.vibesIn].slice(0, 50) };
}

export function markVibesSeen<S extends SocialState>(s: S): S {
  return s.vibesIn.some((v) => !v.seen) ? { ...s, vibesIn: s.vibesIn.map((v) => ({ ...v, seen: true })) } : s;
}

/** A kind reply from a sample friend (so the flow can be tried without a server). */
export function sampleReply(key: VibeKey): VibeKey {
  const replies: Record<VibeKey, VibeKey> = {
    kalakku: "well_done", saapitiya: "with_you", proud: "kalakku", rest: "with_you", with_you: "proud", well_done: "kalakku",
  };
  return replies[key];
}

/* ---------- nest ---------- */

export function createNest<S extends SocialState>(s: S, name: string, code: string): S {
  return { ...s, nest: { name: name.trim().slice(0, 30), code, weeklyGoal: 30, members: [] } };
}

/** Only accepted friends can be in the nest (on the server they join with the nest code). */
export function addToNest<S extends SocialState>(s: S, friendId: string): S {
  const f = s.friends.find((x) => x.id === friendId && x.status === "accepted");
  if (!s.nest || !f || s.nest.members.includes(friendId) || s.nest.members.length >= 7) return s;
  return { ...s, nest: { ...s.nest, members: [...s.nest.members, friendId] } };
}

/** Monday of the week that holds `day` (weeks run Monday to Sunday). */
export function weekStart(day: string): string {
  const wd = weekday(day); // 0 = Sunday
  return addDays(day, -((wd + 6) % 7));
}

export type NestWeek = {
  total: number;
  goal: number;
  /** 0..1 */
  progress: number;
  byMember: { id: string; goals: number; here: boolean }[];
};

/**
 * The nest fills a shared pot with everyone's goals this week.
 * `me` is the user's own goals per day (from the local loop).
 */
export function nestWeek(nest: Nest, friends: Friend[], me: { id: string; done: Record<string, string[]> }, today: string): NestWeek {
  const start = weekStart(today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i)).filter((d) => d <= today);
  const sum = (f: (d: string) => number) => days.reduce((n, d) => n + f(d), 0);
  const byMember = [
    { id: me.id, goals: sum((d) => (me.done[d] ?? []).length), here: (me.done[today] ?? []).length > 0 },
    ...nest.members
      .map((id) => friends.find((f) => f.id === id))
      .filter((f): f is Friend => Boolean(f))
      .map((f) => ({ id: f.id, goals: sum((d) => f.goals[d] ?? 0), here: f.hereOn.includes(today) })),
  ];
  const total = byMember.reduce((n, m) => n + m.goals, 0);
  return { total, goal: nest.weeklyGoal, progress: Math.min(1, total / nest.weeklyGoal), byMember };
}

/* ---------- sample friends (no server yet) ---------- */

export function sampleFriends(lang: "ta" | "en", today: string): Friend[] {
  const d = (n: number) => addDays(today, -n);
  const ta = lang === "ta";
  return [
    {
      id: "s-akka", name: ta ? "அக்கா" : "Akka", kiliName: ta ? "மல்லி" : "Malli", stage: "grown",
      wear: { neck: "jasmine", body: "pavadai-red" }, status: "accepted", sample: true,
      hereOn: [today, d(1), d(2), d(4)], goals: { [today]: 2, [d(1)]: 3, [d(2)]: 3, [d(4)]: 1 },
    },
    {
      id: "s-appa", name: ta ? "அப்பா" : "Appa", kiliName: ta ? "சிங்கம்" : "Singam", stage: "wise",
      wear: { body: "angavastram", eyes: "glasses" }, status: "accepted", sample: true,
      hereOn: [d(1), d(2), d(3)], goals: { [d(1)]: 2, [d(2)]: 1, [d(3)]: 2 },
    },
    {
      id: "s-karthik", name: ta ? "கார்த்திக்" : "Karthik", kiliName: ta ? "ராக்கெட்" : "Rocket", stage: "young",
      wear: { eyes: "glasses" }, status: "accepted", sample: true,
      hereOn: [today], goals: { [today]: 1 },
    },
    {
      id: "s-divya", name: ta ? "திவ்யா" : "Divya", kiliName: ta ? "பூ" : "Poo", stage: "chick",
      wear: {}, status: "incoming", sample: true, hereOn: [], goals: {},
    },
  ];
}

export function sampleNest(lang: "ta" | "en"): Nest {
  return { name: lang === "ta" ? "எங்க வீடு" : "Our home", code: "VEEDU7", weeklyGoal: 30, members: ["s-akka", "s-appa"], sample: true };
}
