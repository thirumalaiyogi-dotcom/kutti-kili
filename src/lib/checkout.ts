"use client";

import { setState } from "./store";
import { toDateKey } from "./dates";

type Result = { ok: true } | { ok: false; reason: "not_configured" | "cancelled" | "failed" };

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (o: Record<string, unknown>) => { open(): void; on(ev: string, cb: () => void): void };

function loadCheckout(): Promise<RazorpayCtor> {
  const w = window as unknown as { Razorpay?: RazorpayCtor };
  if (w.Razorpay) return Promise.resolve(w.Razorpay);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => (w.Razorpay ? resolve(w.Razorpay) : reject(new Error("no Razorpay")));
    s.onerror = () => reject(new Error("checkout.js failed"));
    document.head.appendChild(s);
  });
}

function save(token: string, paymentId: string) {
  setState({ premium: { token, paymentId, at: toDateKey(new Date()) } });
}

/** Opens Razorpay Checkout for ₹99. Unlocks only after our server has confirmed the payment with Razorpay. */
export async function buyUnlock(opts: { device: string; name: string; lang: "ta" | "en" }): Promise<Result> {
  const res = await fetch("/api/pay/order", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ device: opts.device }),
  }).catch(() => null);
  if (!res) return { ok: false, reason: "failed" };
  if (res.status === 503) return { ok: false, reason: "not_configured" };
  if (!res.ok) return { ok: false, reason: "failed" };
  const order = (await res.json()) as { orderId: string; keyId: string; amount: number; currency: string };

  let Razorpay: RazorpayCtor;
  try {
    Razorpay = await loadCheckout();
  } catch {
    return { ok: false, reason: "failed" };
  }

  return new Promise<Result>((resolve) => {
    let settled = false;
    const done = (r: Result) => {
      if (!settled) {
        settled = true;
        resolve(r);
      }
    };
    const rz = new Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: opts.lang === "ta" ? "குட்டி கிளி" : "Kutti Kili",
      description: opts.lang === "ta" ? "கிளி நண்பர் (ஒரு முறை)" : "Kili Friend (one time)",
      notes: { app: "kutti-kili" },
      prefill: opts.name ? { name: opts.name } : undefined,
      theme: { color: "#2f7d4f" },
      handler: async (r: RazorpayResponse) => {
        const v = await fetch("/api/pay/verify", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(r),
        }).catch(() => null);
        if (v?.ok) {
          const { token, paymentId } = (await v.json()) as { token: string; paymentId: string };
          save(token, paymentId);
          done({ ok: true });
        } else done({ ok: false, reason: "failed" });
      },
      modal: { ondismiss: () => done({ ok: false, reason: "cancelled" }) },
    });
    rz.on("payment.failed", () => done({ ok: false, reason: "failed" }));
    rz.open();
  });
}

export async function restoreUnlock(paymentId: string): Promise<Result> {
  const res = await fetch("/api/pay/restore", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ paymentId: paymentId.trim() }),
  }).catch(() => null);
  if (!res) return { ok: false, reason: "failed" };
  if (res.status === 503) return { ok: false, reason: "not_configured" };
  if (!res.ok) return { ok: false, reason: "failed" };
  const { token, paymentId: id } = (await res.json()) as { token: string; paymentId: string };
  save(token, id);
  return { ok: true };
}
