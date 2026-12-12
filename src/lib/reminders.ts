/**
 * Kili's reminders: at most two a day, in Kili's own voice.
 * The morning one is skipped once you have checked in, the evening one once you have said thanks.
 */
import { addDays, toDateKey } from "./dates.ts";

export type Slot = "morning" | "evening";
export type Reminder = { id: string; slot: Slot; date: string; at: number; title: string; body: string; url: string };

export type ReminderInput = {
  remindersOn: boolean;
  morning: string; // "HH:MM"
  evening: string;
  lang: "ta" | "en";
  name: string;
  kiliName: string;
  checkins: Record<string, unknown>;
  thanks: Record<string, unknown>;
};

export const MAX_PER_DAY = 2;

const LINES = {
  ta: {
    morning: [
      (k: string, n: string) => `காலை வணக்கம்${n ? ` ${n}` : ""}! இன்று மனசு எப்படி இருக்கு? ${k}கிட்ட ஒரு வார்த்தை சொல்லுங்க 🌞`,
      (k: string) => `${k} ஜன்னல் ஓரத்துல காத்திருக்கு. இன்றைய முதல் சின்ன படி என்ன?`,
      () => `ஒரு மிடறு தண்ணீர், ஒரு நீண்ட மூச்சு. அப்புறம் தொடங்கலாமா? 🌿`,
      () => `இன்று ஒரே ஒரு இலக்கு போதும். வாங்க, சேர்ந்து பார்க்கலாம் ✨`,
      (k: string) => `${k} இன்று உங்களுக்காக ஒரு புது பாட்டு கத்துக்கிச்சு. வந்து கேளுங்க 🎶`,
    ],
    evening: [
      () => `இன்றைக்கு எது கொஞ்சம் நல்லா இருந்தது? ஒன்று மட்டும் சொல்லுங்க 🌙`,
      (k: string) => `நாள் முடியப் போகுது. தூங்கும் முன் ${k}கிட்ட ஒரு நன்றி சொல்லலாமா?`,
      () => `எவ்வளவு செஞ்சீங்கன்னு முக்கியம் இல்லை. இன்று வந்ததே போதும் 💛`,
      () => `படுக்கும் முன் ஒரு நிமிடம் மெதுவா மூச்சு விடலாமா? 🌬️`,
      (k: string, n: string) => `${n ? `${n}, ` : ""}இன்றைய நாளுக்கு ஒரு சின்ன நன்றி? ${k} கேட்க ஆசையா இருக்கு 🪔`,
    ],
    title: { morning: (k: string) => `${k} 🦜 காலை`, evening: (k: string) => `${k} 🦜 இரவு` },
    fallbackKili: "குட்டி கிளி",
  },
  en: {
    morning: [
      (k: string, n: string) => `Good morning${n ? `, ${n}` : ""}! How's your heart today? Tell ${k} in one tap 🌞`,
      (k: string) => `${k} is waiting by the window. What's your first small step today?`,
      () => `A sip of water, one long breath. Ready to begin? 🌿`,
      () => `Just one goal is enough today. Let's look together ✨`,
      (k: string) => `${k} learned a new tune for you today. Come listen 🎶`,
    ],
    evening: [
      () => `What felt a little good today? Just one thing 🌙`,
      (k: string) => `The day is winding down. Say one thanks to ${k} before sleep?`,
      () => `It doesn't matter how much you did. Showing up was enough 💛`,
      () => `One minute of slow breathing before bed? 🌬️`,
      (k: string, n: string) => `${n ? `${n}, ` : ""}one small thanks for today? ${k} would love to hear it 🪔`,
    ],
    title: { morning: (k: string) => `${k} 🦜 morning`, evening: (k: string) => `${k} 🦜 evening` },
    fallbackKili: "Kutti Kili",
  },
} as const;

function dayNumber(date: string): number {
  return Math.floor(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)) / 86_400_000);
}

/** The same line all day, a different one each day. */
export function lineFor(input: Pick<ReminderInput, "lang" | "name" | "kiliName">, slot: Slot, date: string) {
  const L = LINES[input.lang];
  const k = input.kiliName.trim() || L.fallbackKili;
  const list = L[slot];
  const pick = list[(dayNumber(date) * 3 + (slot === "evening" ? 2 : 0)) % list.length];
  return { title: L.title[slot](k), body: pick(k, input.name.trim()) };
}

function at(date: string, hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10), h || 0, m || 0).getTime();
}

/** Upcoming reminders from `now`, in the phone's local time, for `days` days. */
export function planReminders(input: ReminderInput, now: Date, days = 2): Reminder[] {
  if (!input.remindersOn) return [];
  const today = toDateKey(now);
  const out: Reminder[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(today, i);
    const slots: [Slot, string, boolean][] = [
      ["morning", input.morning, !!input.checkins[date]],
      ["evening", input.evening, !!input.thanks[date]],
    ];
    for (const [slot, time, done] of slots) {
      const when = at(date, time);
      if (done || when <= now.getTime()) continue;
      out.push({ id: `${date}:${slot}`, slot, date, at: when, ...lineFor(input, slot, date), url: `/today?from=reminder&slot=${slot}` });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

/** Reminders that are due now but were not shown yet (for the service worker). Never more than 2 a day. */
export function dueReminders(plan: Reminder[], now: number, shown: string[], graceMs = 3 * 3_600_000): Reminder[] {
  const perDay = new Map<string, number>();
  for (const id of shown) perDay.set(id.split(":")[0], (perDay.get(id.split(":")[0]) ?? 0) + 1);
  const due: Reminder[] = [];
  for (const r of plan) {
    if (r.at > now || now - r.at > graceMs || shown.includes(r.id)) continue;
    const n = perDay.get(r.date) ?? 0;
    if (n >= MAX_PER_DAY) continue;
    perDay.set(r.date, n + 1);
    due.push(r);
  }
  return due;
}

/* ---------- calendar file (.ics) ---------- */

function icsEscape(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

/** Fold long lines at 75 octets, as the calendar format asks. */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let cur = "";
  let len = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (len + n > (parts.length ? 74 : 75)) {
      parts.push(cur);
      cur = "";
      len = 0;
    }
    cur += ch;
    len += n;
  }
  parts.push(cur);
  return parts.join("\r\n ");
}

/** Two daily repeating calendar events with an alert, for phones where web notifications sleep. */
export function calendarFile(input: ReminderInput, start: string, origin: string, stamp: string): string {
  const L = LINES[input.lang];
  const k = input.kiliName.trim() || L.fallbackKili;
  const d = start.replace(/-/g, "");
  const event = (slot: Slot, time: string) => {
    const t = time.replace(":", "") + "00";
    const body = input.lang === "ta"
      ? slot === "morning" ? `${k}கிட்ட இன்று எப்படி இருக்கீங்கன்னு சொல்லுங்க 🌞` : `இன்றைக்கு ஒரு நன்றி சொல்லுங்க 🌙`
      : slot === "morning" ? `Tell ${k} how you are today 🌞` : `Say one thanks for today 🌙`;
    return [
      "BEGIN:VEVENT",
      `UID:kutti-kili-${slot}-${d}@kutti-kili`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=Asia/Kolkata:${d}T${t}`,
      "DURATION:PT5M",
      "RRULE:FREQ=DAILY",
      `SUMMARY:${icsEscape(L.title[slot](k))}`,
      `DESCRIPTION:${icsEscape(`${body}\n${origin}/today`)}`,
      `URL:${origin}/today`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsEscape(body)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
    ];
  };
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kutti Kili//Reminders//TA",
    "CALSCALE:GREGORIAN",
    "BEGIN:VTIMEZONE",
    "TZID:Asia/Kolkata",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0530",
    "TZOFFSETTO:+0530",
    "TZNAME:IST",
    "END:STANDARD",
    "END:VTIMEZONE",
    ...event("morning", input.morning),
    ...event("evening", input.evening),
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
