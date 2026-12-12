"use client";

import { useState } from "react";
import { useT } from "@/lib/useT";
import { rupees } from "@/lib/premium";
import { CalmHeader } from "@/components/CalmHeader";
import { PrimaryButton } from "@/components/ui";

type Row = { id: string; at: number; amount: number; status: string; method: string; who: string };
type Data = { mode: "test" | "live"; totalPaise: number; captured: number; payments: Row[] };

/** Owner-only view of ₹99 payments, read live from Razorpay. The key is kept only for this tab. */
export default function Admin() {
  const { t, lang } = useT();
  const [key, setKey] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/admin/payments", { headers: { "x-admin-key": key } }).catch(() => null);
    setBusy(false);
    if (!res || !res.ok) {
      setData(null);
      setErr(res?.status === 503 ? t.payNotReady : t.adminBad);
      return;
    }
    setData((await res.json()) as Data);
  };

  const fmt = new Intl.DateTimeFormat(lang === "ta" ? "ta-IN" : "en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

  return (
    <main className="mx-auto min-h-dvh w-full max-w-2xl px-5 pb-12 pt-[max(1rem,env(safe-area-inset-top))]">
      <CalmHeader title={t.adminTitle} back={t.back2} href="/settings" />
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void load();
        }}
      >
        <input
          type="password"
          aria-label={t.adminKey}
          placeholder={t.adminKey}
          value={key}
          onChange={(e) => setKey(e.target.value)}
          autoComplete="off"
          className="min-h-12 min-w-0 flex-1 rounded-2xl border-2 border-line bg-surface px-3 text-base text-ink focus:border-leaf focus:outline-none"
        />
        <PrimaryButton type="submit" disabled={!key || busy} className="!min-h-12 !w-auto shrink-0 !px-5 !text-base">
          {t.adminLoad}
        </PrimaryButton>
      </form>
      {err ? <p role="alert" className="mt-3 rounded-2xl bg-surface-2 px-4 py-3 text-ink">{err}</p> : null}

      {data ? (
        <>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-card border-2 border-line bg-surface p-4">
              <p className="text-sm text-ink-2">{t.adminTotal}</p>
              <p className="text-2xl font-bold tabular-nums text-ink">{rupees(data.totalPaise)}</p>
            </div>
            <div className="rounded-card border-2 border-line bg-surface p-4">
              <p className="text-sm text-ink-2">{data.mode === "test" ? "🧪 TEST" : "🟢 LIVE"}</p>
              <p className="text-2xl font-bold tabular-nums text-ink">{t.adminCount(data.captured)}</p>
            </div>
          </div>
          {data.payments.length === 0 ? (
            <p className="mt-5 text-ink-2">{t.adminEmpty}</p>
          ) : (
            <ul className="mt-5 divide-y divide-line rounded-card border-2 border-line bg-surface">
              {data.payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm text-ink">{p.id}</p>
                    <p className="text-xs text-ink-2">{fmt.format(p.at)} · {p.method || "—"} · {p.who || "—"}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold tabular-nums text-ink">{rupees(p.amount)}</p>
                    <p className={`text-xs font-semibold ${p.status === "captured" ? "text-leaf" : "text-ink-2"}`}>{p.status}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}
    </main>
  );
}
