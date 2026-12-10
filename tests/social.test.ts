import { test } from "node:test";
import assert from "node:assert/strict";
import {
  makeCode, normaliseCode, prettyCode, sendVibe, canSend, receiveVibe, markVibesSeen, acceptFriend, removeFriend,
  createNest, addToNest, nestWeek, weekStart, sampleFriends, type SocialState,
} from "../src/lib/social.ts";

const base = (): SocialState => ({ myCode: "ABC234", friends: sampleFriends("ta", "2026-12-10"), vibesIn: [], vibesSent: {}, nest: null });

test("codes are 6 clear letters and accept many spellings", () => {
  const c = makeCode();
  assert.match(c, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.equal(normaliseCode("kili-ab12cd"), "AB12CD");
  assert.equal(normaliseCode(" KILI AB 12 CD "), "AB12CD");
  assert.equal(normaliseCode("AB12"), null);
  assert.equal(prettyCode("AB12CD"), "KILI-AB12CD");
});

test("each vibe goes to a friend once a day", () => {
  let s = base();
  s = sendVibe(s, "s-akka", "kalakku", "2026-12-10");
  assert.equal(canSend(s, "s-akka", "kalakku", "2026-12-10"), false);
  assert.equal(canSend(s, "s-akka", "rest", "2026-12-10"), true);
  assert.equal(canSend(s, "s-akka", "kalakku", "2026-12-11"), true);
  assert.equal(sendVibe(s, "s-akka", "kalakku", "2026-12-10"), s);
});

test("received vibes are kept newest first and can be marked seen", () => {
  let s = base();
  s = receiveVibe(s, { id: "1", from: "s-akka", key: "proud", at: 1, seen: false });
  s = receiveVibe(s, { id: "2", from: "s-appa", key: "rest", at: 2, seen: false });
  assert.deepEqual(s.vibesIn.map((v) => v.id), ["2", "1"]);
  s = markVibesSeen(s);
  assert.ok(s.vibesIn.every((v) => v.seen));
});

test("requests can be accepted, and removing a friend takes them out of the nest", () => {
  let s = acceptFriend(base(), "s-divya");
  assert.equal(s.friends.find((f) => f.id === "s-divya")?.status, "accepted");
  s = createNest(s, "  Veedu  ", "NEST22");
  s = addToNest(s, "s-akka");
  s = addToNest(s, "s-akka");
  assert.deepEqual(s.nest?.members, ["s-akka"]);
  assert.equal(s.nest?.name, "Veedu");
  s = removeFriend(s, "s-akka");
  assert.deepEqual(s.nest?.members, []);
});

test("only accepted friends can join the nest", () => {
  let s = createNest(base(), "Veedu", "NEST22");
  s = addToNest(s, "s-divya"); // still a request
  assert.deepEqual(s.nest?.members, []);
});

test("the nest pot adds everyone's goals from Monday to today", () => {
  assert.equal(weekStart("2026-12-10"), "2026-12-07"); // Thursday -> Monday
  assert.equal(weekStart("2026-12-13"), "2026-12-07"); // Sunday -> Monday
  let s = createNest(base(), "Veedu", "NEST22");
  s = addToNest(addToNest(s, "s-akka"), "s-appa");
  const w = nestWeek(s.nest!, s.friends, { id: "me", done: { "2026-12-09": ["a", "b"], "2026-12-01": ["x"] } }, "2026-12-10");
  // me: 2 (12-01 is last week) · akka: 2+3+3 (12-06 is last week) · appa: 2+1+2
  assert.equal(w.byMember.find((m) => m.id === "me")?.goals, 2);
  assert.equal(w.byMember.find((m) => m.id === "s-akka")?.goals, 8);
  assert.equal(w.byMember.find((m) => m.id === "s-appa")?.goals, 5);
  assert.equal(w.total, 15);
  assert.equal(w.progress, 0.5);
});
