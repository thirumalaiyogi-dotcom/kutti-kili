import { createOrder, payEnv, PRICE_PAISE } from "@/lib/server/pay";

/** Create a ₹99 Razorpay order. The browser then opens Razorpay Checkout with it. */
export async function POST(request: Request) {
  const env = payEnv();
  if (!env) return Response.json({ error: "not_configured" }, { status: 503 });
  const { device } = (await request.json().catch(() => ({}))) as { device?: string };
  try {
    const order = await createOrder(env, `kili_${String(device ?? "").replace(/[^a-z0-9]/gi, "").slice(0, 20)}_${Date.now()}`);
    return Response.json({ orderId: order.id, keyId: env.keyId, amount: PRICE_PAISE, currency: "INR" });
  } catch {
    return Response.json({ error: "order_failed" }, { status: 502 });
  }
}
