import { test } from "node:test";
import assert from "node:assert/strict";
import { skyPhase } from "../src/lib/sky.ts";

test("sky phase follows the hour", () => {
  assert.equal(skyPhase(4), "night");
  assert.equal(skyPhase(5), "dawn");
  assert.equal(skyPhase(6), "dawn");
  assert.equal(skyPhase(7), "day");
  assert.equal(skyPhase(16), "day");
  assert.equal(skyPhase(17), "dusk");
  assert.equal(skyPhase(18), "dusk");
  assert.equal(skyPhase(19), "night");
  assert.equal(skyPhase(23), "night");
  assert.equal(skyPhase(0), "night");
});
