import { test } from "node:test";
import assert from "node:assert/strict";
import { calendarFile, dueReminders, lineFor, MAX_PER_DAY, planReminders, type ReminderInput } from "../src/lib/reminders.ts";

const base: ReminderInput = {
  remindersOn: true, morning: "07:30", evening: "21:00", lang: "ta", name: "மீனா", kiliName: "பச்சை",
  checkins: {}, thanks: {},
};
const at = (d: string, hm: string) => new Date(`${d}T${hm}:00`);

test("two reminders a day, only in the future", () => {
  const plan = planReminders(base, at("2026-12-12", "06:00"), 2);
  assert.deepEqual(plan.map((r) => r.id), ["2026-12-12:morning", "2026-12-12:evening", "2026-12-13:morning", "2026-12-13:evening"]);
  const later = planReminders(base, at("2026-12-12", "08:00"), 1);
  assert.deepEqual(later.map((r) => r.id), ["2026-12-12:evening"]);
});

test("skip the morning after a check-in and the evening after thanks", () => {
  const plan = planReminders({ ...base, checkins: { "2026-12-12": 1 }, thanks: { "2026-12-12": "x" } }, at("2026-12-12", "06:00"), 1);
  assert.equal(plan.length, 0);
});

test("reminders off means none", () => {
  assert.equal(planReminders({ ...base, remindersOn: false }, at("2026-12-12", "06:00")).length, 0);
});

test("Kili's words use the names and change by day", () => {
  const a = lineFor(base, "morning", "2026-12-12");
  const b = lineFor(base, "morning", "2026-12-13");
  assert.match(a.title, /பச்சை/);
  assert.notEqual(a.body, b.body);
  const en = lineFor({ ...base, lang: "en", kiliName: "" }, "evening", "2026-12-12");
  assert.match(en.title, /Kutti Kili/);
});

test("the service worker never shows more than two a day, and not stale ones", () => {
  const plan = planReminders(base, at("2026-12-12", "06:00"), 2);
  const eve = plan[1].at;
  assert.deepEqual(dueReminders(plan, eve + 60_000, []).map((r) => r.id), ["2026-12-12:morning", "2026-12-12:evening"].filter((id) => id.endsWith("evening")));
  assert.equal(dueReminders(plan, eve + 60_000, ["2026-12-12:evening"]).length, 0);
  assert.equal(dueReminders(plan, eve + 60_000, ["2026-12-12:a", "2026-12-12:b"]).length, 0);
  assert.equal(MAX_PER_DAY, 2);
  assert.equal(dueReminders(plan, eve + 4 * 3_600_000, []).length, 0);
});

test("calendar file repeats daily at the chosen times", () => {
  const ics = calendarFile(base, "2026-12-12", "https://kutti-kili.example", "20261212T000000Z");
  assert.match(ics, /DTSTART;TZID=Asia\/Kolkata:20261212T073000/);
  assert.match(ics, /DTSTART;TZID=Asia\/Kolkata:20261212T210000/);
  assert.equal(ics.match(/RRULE:FREQ=DAILY/g)?.length, 2);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  for (const line of ics.split("\r\n")) assert.ok(new TextEncoder().encode(line).length <= 75, line);
});
