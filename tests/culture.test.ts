import { test } from "node:test";
import assert from "node:assert/strict";
import { buy, toggleWear, weeklyItem, ITEMS, type ShopState } from "../src/lib/shop.ts";
import { activeFestival, upcomingFestivals, FESTIVALS } from "../src/lib/festivals.ts";
import { kuralFor, KURALS } from "../src/lib/kural.ts";

const shop = (wallet: number): ShopState => ({ wallet, owned: [], wearing: {} });

test("buying spends saved grains and puts the item on", () => {
  const s = buy(shop(20), "jasmine");
  assert.equal(s.wallet, 8);
  assert.deepEqual(s.owned, ["jasmine"]);
  assert.equal(s.wearing.neck, "jasmine");
});

test("cannot buy without enough grains, or buy twice", () => {
  assert.deepEqual(buy(shop(3), "jasmine"), shop(3));
  const once = buy(shop(40), "jasmine");
  assert.equal(buy(once, "jasmine").wallet, once.wallet);
});

test("one item per slot; tapping again takes it off", () => {
  let s = buy(shop(100), "angavastram");
  s = buy(s, "pavadai-red");
  assert.equal(s.wearing.body, "pavadai-red");
  s = toggleWear(s, "angavastram");
  assert.equal(s.wearing.body, "angavastram");
  s = toggleWear(s, "angavastram");
  assert.equal(s.wearing.body, undefined);
});

test("the weekly item changes on Fridays", () => {
  assert.equal(weeklyItem("2026-12-10").key, weeklyItem("2026-12-04").key); // same week (Thu)
  assert.notEqual(weeklyItem("2026-12-11").key, weeklyItem("2026-12-10").key); // Friday
  assert.ok(!ITEMS.some((i) => i.key === weeklyItem("2026-12-11").key));
});

test("festival weeks run 3 days either side", () => {
  assert.equal(activeFestival("2026-12-21"), null);
  assert.equal(activeFestival("2026-12-22")?.key, "christmas-2026");
  assert.equal(activeFestival("2026-12-28")?.key, "christmas-2026");
  assert.equal(activeFestival("2027-01-14")?.key, "pongal-2027");
  assert.equal(upcomingFestivals("2026-12-10")[0].key, "christmas-2026");
  assert.equal(upcomingFestivals("2026-12-10")[0].inDays, 15);
});

test("festival dates are in order", () => {
  const dates = FESTIVALS.map((f) => f.date);
  assert.deepEqual([...dates].sort(), dates);
});

test("kural of the day is stable and changes daily", () => {
  assert.equal(kuralFor("2026-12-10").n, kuralFor("2026-12-10").n);
  assert.notEqual(kuralFor("2026-12-10").n, kuralFor("2026-12-11").n);
  assert.ok(KURALS.every((k) => k.l1 && k.l2 && k.ta && k.en));
});
