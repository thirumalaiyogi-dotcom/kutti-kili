import { fetchOrder, fetchPayment, paymentUnlocks, payEnv, unlockToken } from "@/lib/server/pay";

/** New phone? Enter the payment ID from the Razorpay receipt (pay_...) to unlock again. */
export async function POST(request: Request) {
  const env = payEnv();
  if (!env) return Response.json({ error: "not_configured" }, { status: 503 });
  const { paymentId } = (await request.json().catch(() => ({}))) as { paymentId?: string };
  const id = String(paymentId ?? "").trim();
  if (!/^pay_[A-Za-z0-9]{6,30}$/.test(id)) return Response.json({ error: "bad_id" }, { status: 400 });
  try {
    const payment = await fetchPayment(env, id);
    const order = payment.order_id ? await fetchOrder(env, payment.order_id) : undefined;
    if (!paymentUnlocks(payment, order?.notes)) return Response.json({ error: "not_found" }, { status: 404 });
    return Response.json({ token: unlockToken(env.unlockSecret, id), paymentId: id });
  } catch {
    return Response.json({ error: "not_found" }, { status: 404 });
  }
}
