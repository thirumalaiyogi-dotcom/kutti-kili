import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  checkUnlockToken, paymentUnlocks, unlockToken, verifyPaymentSignature, verifyWebhook, mask,
} from "../src/lib/server/pay.ts";
import { cardOpen, isPremium, patternOpen, presetOpen, rupees, soundOpen } from "../src/lib/premium.ts";

const h = (k: string, d: string) => createHmac("sha256", k).update(d).digest("hex");

test("checkout signature is order|payment with the key secret", () => {
  const sig = h("sec", "order_1|pay_1");
  assert.equal(verifyPaymentSignature("sec", "order_1", "pay_1", sig), true);
  assert.equal(verifyPaymentSignature("sec", "order_1", "pay_2", sig), false);
  assert.equal(verifyPaymentSignature("other", "order_1", "pay_1", sig), false);
  assert.equal(verifyPaymentSignature("sec", "order_1", "pay_1", "short"), false);
});

test("webhook signature is over the raw body", () => {
  const body = '{"event":"payment.captured"}';
  assert.equal(verifyWebhook("wh", body, h("wh", body)), true);
  assert.equal(verifyWebhook("wh", body + " ", h("wh", body)), false);
});

test("only a captured ₹99 INR payment for this app unlocks", () => {
  const ok = { status: "captured", amount: 9900, currency: "INR", notes: { app: "kutti-kili" } };
  assert.equal(paymentUnlocks(ok), true);
  assert.equal(paymentUnlocks({ ...ok, status: "authorized" }), false);
  assert.equal(paymentUnlocks({ ...ok, amount: 100 }), false);
  assert.equal(paymentUnlocks({ ...ok, currency: "USD" }), false);
  assert.equal(paymentUnlocks({ ...ok, notes: [] }), false);
  assert.equal(paymentUnlocks({ ...ok, notes: [] }, { app: "kutti-kili" }), true);
  assert.equal(paymentUnlocks({ ...ok, notes: { app: "other" } }), false);
});

test("unlock token is tied to the payment and the server secret", () => {
  const t = unlockToken("u", "pay_ABC123");
  assert.equal(checkUnlockToken("u", t), true);
  assert.equal(checkUnlockToken("x", t), false);
  assert.equal(checkUnlockToken("u", t.replace("pay_ABC123", "pay_ZZZ999")), false);
  assert.equal(checkUnlockToken("u", "nodot"), false);
  assert.equal(isPremium({ premium: { token: t, paymentId: "pay_ABC123", at: "2026-12-12" } }), true);
  assert.equal(isPremium({ premium: { token: t, paymentId: "pay_OTHER1", at: "2026-12-12" } }), false);
  assert.equal(isPremium({ premium: null }), false);
});

test("free things stay free, the rest opens with the unlock", () => {
  const free = { premium: null };
  const paid = { premium: { token: unlockToken("u", "pay_ABC123"), paymentId: "pay_ABC123", at: "x" } };
  assert.equal(soundOpen(free, "rain"), true);
  assert.equal(soundOpen(free, "sea"), false);
  assert.equal(soundOpen(free, "veena"), true);
  assert.equal(soundOpen(free, "village"), false);
  assert.equal(soundOpen(paid, "sea"), true);
  assert.equal(patternOpen(free, "calm"), true);
  assert.equal(patternOpen(free, "sleep"), false);
  assert.equal(presetOpen(free, 0), true);
  assert.equal(presetOpen(free, 1), false);
  assert.equal(cardOpen(free, "week"), true);
  assert.equal(cardOpen(free, "month"), false);
  assert.equal(cardOpen(paid, "month"), true);
});

test("money and privacy helpers", () => {
  assert.equal(rupees(9900), "₹99");
  assert.equal(rupees(123450), "₹1,234.50");
  assert.equal(mask("someone@example.com").includes("someone"), false);
});
