/**
 * Razorpay helpers for the ₹99 lifetime unlock (server only).
 * No database yet: the server confirms every payment with Razorpay itself before it signs an unlock token,
 * so a forged browser callback can never unlock anything.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export const PRICE_PAISE = 9900;
export const APP_TAG = "kutti-kili";

export function hmac(secret: string, data: string): string {
  return createHmac("sha256", secret).update(data).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Checkout success signature: HMAC-SHA256(order_id + "|" + payment_id, key_secret). */
export function verifyPaymentSignature(secret: string, orderId: string, paymentId: string, signature: string): boolean {
  return safeEqual(hmac(secret, `${orderId}|${paymentId}`), signature);
}

/** Webhook signature: HMAC-SHA256(raw request body, webhook secret), sent as X-Razorpay-Signature. */
export function verifyWebhook(secret: string, rawBody: string, signature: string): boolean {
  return safeEqual(hmac(secret, rawBody), signature);
}

/** The token the phone keeps after a confirmed payment. */
export function unlockToken(secret: string, paymentId: string): string {
  return `${paymentId}.${hmac(secret, `${APP_TAG}|lifetime|${paymentId}`)}`;
}

export function checkUnlockToken(secret: string, token: string): boolean {
  const i = token.lastIndexOf(".");
  if (i <= 0) return false;
  return safeEqual(unlockToken(secret, token.slice(0, i)), token);
}

/** A payment unlocks only if it is captured, for the full price, in INR, and made for this app. */
type Notes = Record<string, string> | unknown[] | undefined;
const isOurs = (n: Notes) => !Array.isArray(n) && (n ?? {}).app === APP_TAG;

export function paymentUnlocks(
  p: { status?: string; amount?: number; currency?: string; notes?: Notes },
  orderNotes?: Notes,
): boolean {
  return p.status === "captured" && p.amount === PRICE_PAISE && p.currency === "INR" && (isOurs(p.notes) || isOurs(orderNotes));
}

/* ---------- Razorpay REST (https://api.razorpay.com/v1) ---------- */

export type PayEnv = { keyId: string; keySecret: string; unlockSecret: string };

export function payEnv(): PayEnv | null {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const unlockSecret = process.env.UNLOCK_SECRET;
  return keyId && keySecret && unlockSecret ? { keyId, keySecret, unlockSecret } : null;
}

async function rz<T>(env: PayEnv, path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    ...init,
    headers: {
      Authorization: `Basic ${Buffer.from(`${env.keyId}:${env.keySecret}`).toString("base64")}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`razorpay ${path} ${res.status}`);
  return res.json() as Promise<T>;
}

export type RzOrder = { id: string; amount: number; currency: string; status: string };
export type RzPayment = {
  id: string; order_id: string; amount: number; currency: string; status: string; method?: string;
  created_at: number; notes?: Record<string, string> | unknown[]; email?: string; contact?: string; vpa?: string;
};

export function createOrder(env: PayEnv, receipt: string) {
  return rz<RzOrder>(env, "/orders", {
    method: "POST",
    body: JSON.stringify({ amount: PRICE_PAISE, currency: "INR", receipt: receipt.slice(0, 40), notes: { app: APP_TAG, item: "lifetime" } }),
  });
}

export function fetchOrder(env: PayEnv, orderId: string) {
  return rz<RzOrder & { notes?: Notes }>(env, `/orders/${encodeURIComponent(orderId)}`);
}

export function fetchPayment(env: PayEnv, paymentId: string) {
  return rz<RzPayment>(env, `/payments/${encodeURIComponent(paymentId)}`);
}

export async function listPayments(env: PayEnv, count = 100) {
  const r = await rz<{ items: RzPayment[] }>(env, `/payments?count=${count}`);
  return r.items;
}

/** For the admin page: never show full phone numbers or emails. */
export function mask(s?: string): string {
  if (!s) return "";
  if (s.includes("@")) {
    const [u, d] = s.split("@");
    return `${u.slice(0, 2)}***@${d}`;
  }
  return s.length > 4 ? `${"*".repeat(Math.max(0, s.length - 4))}${s.slice(-4)}` : "****";
}
