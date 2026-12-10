import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PATTERNS, breathAt, cyclesFor, startFocus, pause, resume, timeLeft, nextBlock, mmss,
  upcomingExams, weekInsight, needsHelpCard,
} from "../src/lib/calm.ts";

const calm = PATTERNS[0]; // 4-2-6

test("breathing phases follow in, hold, out", () => {
  assert.equal(breathAt(calm, 0).phase, "in");
  assert.equal(breathAt(calm, 0).left, 4);
  assert.equal(breathAt(calm, 4.5).phase, "hold");
  assert.equal(breathAt(calm, 6.2).phase, "out");
  assert.equal(breathAt(calm, 12.1).phase, "in");
  assert.equal(breathAt(calm, 12.1).cycle, 1);
  assert.equal(cyclesFor(calm, 1), 5);
});

test("focus timer pauses, resumes and rolls into a break", () => {
  let t = startFocus(25, 5, 0);
  assert.equal(timeLeft(t, 60_000), 24 * 60_000);
  t = pause(t, 60_000);
  assert.equal(timeLeft(t, 999_999), 24 * 60_000);
  t = resume(t, 100_000);
  assert.equal(timeLeft(t, 160_000), 23 * 60_000);
  const r = nextBlock(t, 0);
  assert.equal(r.timer.kind, "break");
  assert.equal(r.finishedFocus, true);
  assert.equal(nextBlock(r.timer, 0).finishedFocus, false);
  assert.equal(mmss(65_000), "01:05");
});

test("exams count down and past exams drop off", () => {
  const list = upcomingExams(
    [
      { id: "a", name: "Maths", date: "2026-12-20" },
      { id: "b", name: "Tamil", date: "2026-12-12" },
      { id: "c", name: "Old", date: "2026-12-01" },
    ],
    "2026-12-10",
  );
  assert.deepEqual(list.map((e) => [e.name, e.daysLeft]), [["Tamil", 2], ["Maths", 10]]);
});

test("weekly insight averages mood and finds the top feeling", () => {
  const w = weekInsight(
    {
      checkins: {
        "2026-12-08": { mood: 2, feelings: ["tired", "worried"], note: "" },
        "2026-12-09": { mood: 4, feelings: ["tired"], note: "" },
        "2026-12-10": { mood: 5, feelings: [], note: "" },
      },
      done: { "2026-12-09": ["water", "walk"], "2026-12-01": ["x"] },
      thanks: { "2026-12-08": "amma" },
      calmLog: { "2026-12-10": 2 },
    },
    "2026-12-10",
  );
  assert.equal(w.days.length, 7);
  assert.equal(w.days[0].date, "2026-12-04");
  assert.equal(w.avgMood, 3.7);
  assert.equal(w.topFeeling, "tired");
  assert.equal(w.bestDay, "2026-12-10");
  assert.equal(w.goals, 2);
  assert.equal(w.calm, 2);
  assert.equal(w.thanksLift, null);
});

test("help card shows for worrying words in Tamil or English, not for ordinary days", () => {
  assert.equal(needsHelpCard("I want to die"), true);
  assert.equal(needsHelpCard("வாழ பிடிக்கல"), true);
  assert.equal(needsHelpCard("இன்று தேர்வு இருக்கு"), false);
  assert.equal(needsHelpCard("tired after work"), false);
});
