import { test } from "node:test";
import assert from "node:assert/strict";
import { parseTask } from "../src/lib/parse.ts";

const T = "2026-12-10"; // a Thursday

test("நாளை 5 மணிக்கு டியூஷன்", () => {
  assert.deepEqual(parseTask("நாளை 5 மணிக்கு டியூஷன்", T), { title: "டியூஷன்", date: "2026-12-11", time: "17:00", emoji: "📖" });
});

test("தினமும் காலை 6 மணிக்கு யோகா", () => {
  const r = parseTask("தினமும் காலை 6 மணிக்கு யோகா", T);
  assert.equal(r.date, null);
  assert.equal(r.time, "06:00");
  assert.equal(r.title, "யோகா");
});

test("இரவு 9.30 மணிக்கு அம்மாவுக்கு போன்", () => {
  const r = parseTask("இரவு 9.30 மணிக்கு அம்மாவுக்கு போன்", T);
  assert.equal(r.time, "21:30");
  assert.equal(r.title, "அம்மாவுக்கு போன்");
  assert.equal(r.emoji, "📞");
});

test("English: call amma tomorrow 7pm", () => {
  assert.deepEqual(parseTask("call amma tomorrow 7pm", T), { title: "call amma", date: "2026-12-11", time: "19:00", emoji: "📞" });
});

test("weekday: வெள்ளி கோயில்", () => {
  const r = parseTask("வெள்ளி கோயில்", T);
  assert.equal(r.date, "2026-12-11");
  assert.equal(r.time, null);
  assert.equal(r.title, "கோயில்");
});

test("plain text stays today with no time", () => {
  assert.deepEqual(parseTask("புத்தகம் வாசி", T), { title: "புத்தகம் வாசி", date: T, time: null, emoji: "📚" });
});

test("மாலை alone means evening", () => {
  const r = parseTask("மாலை நடை", T);
  assert.equal(r.time, "18:00");
  assert.equal(r.title, "நடை");
});
