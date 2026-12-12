import { test } from "node:test";
import assert from "node:assert/strict";
import { goalLine, dailyReport, weeklyReport, monthlyReport, headlineKey, showedUp, type ReportInput } from "../src/lib/report.ts";

const s: ReportInput = {
  lang: "ta",
  goals: ["water", "study"],
  tasks: [
    { id: "t1", title: "அம்மாவுக்கு call", emoji: "📞", date: "2026-12-12" },
    { id: "t2", title: "Gym", emoji: "🏋️", date: null },
  ],
  done: {
    "2026-12-12": ["tpl:water", "task:t1", "fest:missing"],
    "2026-12-10": ["tpl:study"],
    "2026-12-01": ["tpl:water", "tpl:study"],
    "2026-11-30": ["tpl:water"],
  },
  checkins: { "2026-12-12": { mood: 4, feelings: [], note: "secret" }, "2026-12-08": { mood: 2, feelings: [], note: "" } },
  thanks: { "2026-12-11": "private words" },
  calmLog: { "2026-12-12": 1 },
  focusDone: { "2026-12-12": 2 },
  postcards: ["marina", "madurai"],
  daysShownUp: 12,
};

test("goal ids turn into lines, unknown ones are skipped", () => {
  assert.equal(goalLine("task:t1", s)?.title, "அம்மாவுக்கு call");
  assert.equal(goalLine("fest:missing", s), null);
  assert.ok(goalLine("tpl:water", s)?.emoji);
});

test("daily report counts today's goals and never carries notes", () => {
  const r = dailyReport(s, "2026-12-12");
  assert.equal(r.done.length, 2);
  assert.equal(r.planned, 4); // 2 templates + t1 today + t2 every day
  assert.equal(r.mood, 4);
  assert.equal(r.calm, 1);
  assert.equal(r.focus, 2);
  assert.equal(r.stage, "grown");
  assert.ok(!JSON.stringify(r).includes("secret"));
});

test("weekly report covers seven days ending today", () => {
  const r = weeklyReport(s, "2026-12-12");
  assert.equal(r.start, "2026-12-06");
  assert.equal(r.goals, 4);
  assert.equal(r.daysHere, 4); // 12 (goals), 11 (thanks), 10 (goal), 8 (check-in)
  assert.equal(r.thanks, 1);
  assert.equal(r.avgMood, 3);
  assert.ok(!JSON.stringify(r).includes("private words"));
});

test("monthly report lays out the month Monday-first", () => {
  const r = monthlyReport(s, "2026-12-12");
  assert.equal(r.days.length, 31);
  assert.equal(r.lead, 1); // 1 Dec 2026 is a Tuesday
  assert.equal(r.daysHere, 5); // 1, 8, 10, 11, 12
  assert.equal(r.goals, 6);
  assert.equal(r.days[20].future, true);
  assert.equal(monthlyReport(s, "2027-02-03").days.length, 28);
});

test("headlines stay kind and scale with effort", () => {
  assert.equal(headlineKey("day", 0), "hlNone");
  assert.equal(headlineKey("day", 1), "hlSome");
  assert.equal(headlineKey("week", 5), "hlLots");
  assert.equal(showedUp(s, "2026-12-09"), false);
});
