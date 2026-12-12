import { listPayments, mask, payEnv, safeEqual } from "@/lib/server/pay";

/** Admin: recent payments straight from Razorpay. Needs the ADMIN_KEY in the x-admin-key header. */
export async function GET(request: Request) {
  const adminKey = process.env.ADMIN_KEY;
  const given = request.headers.get("x-admin-key") ?? "";
  if (!adminKey || adminKey.length < 12 || !safeEqual(adminKey, given)) return Response.json({ error: "forbidden" }, { status: 403 });
  const env = payEnv();
  if (!env) return Response.json({ error: "not_configured" }, { status: 503 });
  try {
    const items = await listPayments(env);
    const ours = items.filter((p) => (!Array.isArray(p.notes) && (p.notes ?? {}).app === "kutti-kili") || p.amount === 9900);
    const captured = ours.filter((p) => p.status === "captured");
    return Response.json({
      mode: env.keyId.startsWith("rzp_test_") ? "test" : "live",
      totalPaise: captured.reduce((n, p) => n + p.amount, 0),
      captured: captured.length,
      payments: ours.map((p) => ({
        id: p.id, at: p.created_at * 1000, amount: p.amount, status: p.status, method: p.method ?? "",
        who: mask(p.vpa || p.contact || p.email),
      })),
    });
  } catch {
    return Response.json({ error: "razorpay_failed" }, { status: 502 });
  }
}
