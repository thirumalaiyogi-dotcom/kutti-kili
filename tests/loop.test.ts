import { test } from "node:test";
import assert from "node:assert/strict";
import {
  toggleGoal, saveCheckIn, saveThanks, settleJourney, finishJourney, stageFor, daysAway, type LoopState,
} from "../src/lib/loop.ts";

const base = (): LoopState => ({
  grains: 0, wallet: 0, bowlSize: 3, done: {}, checkins: {}, thanks: {}, journey: null,
  postcards: [], journeysDone: 0, journeyNotes: {}, daysShownUp: 0, lastShownUp: null,
});
const D1 = "2026-12-10", D2 = "2026-12-11";

test("ticking a goal gives one grain and counts the day once", () => {
  let s = toggleGoal(base(), "water", D1).state;
  s = toggleGoal(s, "walk", D1).state;
  assert.equal(s.grains, 2);
  assert.equal(s.daysShownUp, 1);
  assert.deepEqual(s.done[D1], ["water", "walk"]);
});

test("unticking takes the grain back but never goes below zero", () => {
  let s = toggleGoal(base(), "water", D1).state;
  s = toggleGoal(s, "water", D1).state;
  assert.equal(s.grains, 0);
  s = toggleGoal({ ...s, grains: 0, done: { [D1]: ["x"] } }, "x", D1).state;
  assert.equal(s.grains, 0);
});

test("a full bowl sends Kili on a journey and empties the bowl", () => {
  let s = base();
  s = toggleGoal(s, "a", D1).state;
  s = toggleGoal(s, "b", D1).state;
  const r = toggleGoal(s, "c", D1);
  assert.equal(r.leftOnJourney, true);
  assert.equal(r.state.grains, 0);
  assert.equal(r.state.journey?.placeKey, "marina");
  assert.equal(r.state.journey?.status, "flying");
});

test("while Kili is away the bowl fills but never overflows", () => {
  let s: LoopState = { ...base(), journey: { placeKey: "marina", leftOn: D1, status: "flying" } };
  for (const g of ["a", "b", "c", "d", "e"]) s = toggleGoal(s, g, D1).state;
  assert.equal(s.grains, 3);
  assert.equal(s.journey?.placeKey, "marina");
});

test("Kili returns only on a later day, then the postcard is collected", () => {
  let s: LoopState = { ...base(), journey: { placeKey: "marina", leftOn: D1, status: "flying" } };
  assert.equal(settleJourney(s, D1).journey?.status, "flying");
  s = settleJourney(s, D2);
  assert.equal(s.journey?.status, "returned");
  s = finishJourney(s, "  walked to college  ");
  assert.equal(s.journey, null);
  assert.deepEqual(s.postcards, ["marina"]);
  assert.equal(s.journeysDone, 1);
  assert.equal(s.journeyNotes.marina, "walked to college");
});

test("the next journey goes somewhere new", () => {
  let s: LoopState = { ...base(), postcards: ["marina"], journeysDone: 1, grains: 2 };
  s = toggleGoal(s, "a", D1).state;
  assert.equal(s.journey?.placeKey, "madurai");
});

test("check-in and thanks give one grain each, only the first time", () => {
  let s = saveCheckIn(base(), D1, { mood: 4, feelings: [], note: "" });
  s = saveCheckIn(s, D1, { mood: 5, feelings: [], note: "edit" });
  s = saveThanks(s, D1, "Amma");
  s = saveThanks(s, D1, "Amma and Appa");
  assert.equal(s.grains, 2);
  assert.equal(s.checkins[D1].mood, 5);
  assert.equal(s.daysShownUp, 1);
});

test("stage grows on days shown up, not streaks", () => {
  assert.equal(stageFor(0), "chick");
  assert.equal(stageFor(3), "young");
  assert.equal(stageFor(10), "grown");
  assert.equal(stageFor(45), "wise");
});

test("missed days are only counted, never punished", () => {
  const s = toggleGoal(base(), "a", D1).state;
  assert.equal(daysAway(s, "2026-12-15"), 5);
  const after = toggleGoal(s, "b", "2026-12-15").state;
  assert.equal(after.grains, 2);
  assert.equal(after.daysShownUp, 2);
});

test("every grain also goes to the wallet, and unticking takes it back", () => {
  let s = toggleGoal(base(), "a", D1).state;
  s = saveCheckIn(s, D1, { mood: 3, feelings: [], note: "" });
  assert.equal(s.wallet, 2);
  s = toggleGoal(s, "a", D1).state;
  assert.equal(s.wallet, 1);
});

test("the wallet keeps growing while the bowl empties for a journey", () => {
  let s = base();
  for (const g of ["a", "b", "c", "d"]) s = toggleGoal(s, g, D1).state;
  assert.equal(s.grains, 1);
  assert.equal(s.wallet, 4);
});
