import { fetchOrder, fetchPayment, paymentUnlocks, payEnv, unlockToken, verifyPaymentSignature } from "@/lib/server/pay";

/**
 * After Checkout succeeds: check the signature, then ask Razorpay itself that the payment
 * is captured for ₹99 before signing the unlock. The browser's word alone never unlocks.
 */
export async function POST(request: Request) {
  const env = payEnv();
  if (!env) return Response.json({ error: "not_configured" }, { status: 503 });
  const b = (await request.json().catch(() => ({}))) as Record<string, string>;
  const orderId = b.razorpay_order_id ?? "";
  const paymentId = b.razorpay_payment_id ?? "";
  if (!orderId || !paymentId || !verifyPaymentSignature(env.keySecret, orderId, paymentId, b.razorpay_signature ?? "")) {
    return Response.json({ error: "bad_signature" }, { status: 400 });
  }
  try {
    const [payment, order] = await Promise.all([fetchPayment(env, paymentId), fetchOrder(env, orderId)]);
    if (payment.order_id !== orderId || !paymentUnlocks(payment, order.notes)) {
      return Response.json({ error: "not_captured", status: payment.status }, { status: 402 });
    }
    return Response.json({ token: unlockToken(env.unlockSecret, paymentId), paymentId });
  } catch {
    return Response.json({ error: "check_failed" }, { status: 502 });
  }
}
