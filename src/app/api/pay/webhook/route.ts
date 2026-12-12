import { verifyWebhook } from "@/lib/server/pay";

/**
 * Razorpay webhook (Dashboard > Webhooks, events: payment.captured, order.paid, refund.processed).
 * The signature is checked on the raw body. Until a database is connected, verified events are
 * written to the server log so every payment has an audit trail.
 */
export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return Response.json({ error: "not_configured" }, { status: 503 });
  const raw = await request.text();
  const sig = request.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhook(secret, raw, sig)) return Response.json({ error: "bad_signature" }, { status: 400 });
  try {
    const evt = JSON.parse(raw) as { event?: string; payload?: { payment?: { entity?: { id?: string; amount?: number; status?: string } } } };
    const p = evt.payload?.payment?.entity;
    console.log(JSON.stringify({ kili: "razorpay", event: evt.event, payment: p?.id, amount: p?.amount, status: p?.status }));
  } catch {
    /* still a valid signature: acknowledge so Razorpay doesn't retry forever */
  }
  return Response.json({ ok: true });
}
