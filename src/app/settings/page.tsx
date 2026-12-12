"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FESTIVALS } from "@/lib/festivals";
import { resetState, setState, todayKey } from "@/lib/store";
import { useRouter } from "next/navigation";
import { Sheet } from "@/components/Sheet";
import { useT } from "@/lib/useT";
import { CalmHeader } from "@/components/CalmHeader";
import { Kili } from "@/components/Kili";
import { GhostButton, PrimaryButton, TextField } from "@/components/ui";
import { askNotify, notifyStatus, showReminder, syncPlan, type NotifyStatus } from "@/lib/notify";
import { calendarFile, lineFor } from "@/lib/reminders";
import { isPremium, PREMIUM_LIST } from "@/lib/premium";
import { buyUnlock, restoreUnlock } from "@/lib/checkout";

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex min-h-14 w-full items-center justify-between gap-3 rounded-card border-2 border-line bg-surface px-4 text-left text-base font-medium text-ink"
    >
      <span className="min-w-0">{label}</span>
      <span className={`relative h-8 w-14 shrink-0 rounded-full transition ${on ? "bg-leaf" : "bg-line"}`} aria-hidden="true">
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-7" : "left-1"}`} />
      </span>
    </button>
  );
}

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-6 scroll-mt-4" aria-labelledby={id ? `${id}-h` : undefined}>
      <h2 id={id ? `${id}-h` : undefined} className="mb-2 text-lg font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export default function Settings() {
  const { t, lang, state } = useT();
  const [perm, setPerm] = useState<NotifyStatus>("default");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [payId, setPayId] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [testMode, setTestMode] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const id = setTimeout(() => {
      setPerm(notifyStatus());
      setTestMode(new URLSearchParams(location.search).has("test"));
    }, 0);
    return () => clearTimeout(id);
  }, []);

  if (!state) return <main className="min-h-dvh" />;
  const premium = isPremium(state);
  const today = todayKey(state);

  const allow = async () => {
    const p = await askNotify();
    setPerm(p);
    setState({ notifyAsked: true });
    if (p === "granted") await syncPlan(state);
  };

  const test = async () => {
    const l = lineFor(state, new Date().getHours() < 15 ? "morning" : "evening", today);
    await showReminder({ id: `test-${Date.now()}`, ...l, url: "/today" }, false);
  };

  const downloadIcs = () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const ics = calendarFile(state, today, location.origin, stamp);
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "kutti-kili-reminders.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const explain = (r: { ok: boolean; reason?: string }, failMsg: string) => {
    if (r.ok) setMsg(null);
    else setMsg(r.reason === "not_configured" ? t.payNotReady : r.reason === "cancelled" ? t.payCancelled : failMsg);
  };

  const buy = async () => {
    setBusy(true);
    setMsg(null);
    explain(await buyUnlock({ device: state.myCode, name: state.name, lang }), t.payFailed);
    setBusy(false);
  };

  const restore = async () => {
    setBusy(true);
    setMsg(null);
    explain(await restoreUnlock(payId), t.restoreFailed);
    setBusy(false);
  };

  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `kutti-kili-${today}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const deleteAll = async () => {
    try {
      await caches.delete("kili-reminders");
    } catch {
      /* no Cache Storage */
    }
    resetState();
    router.replace("/onboarding");
  };

  const validPay = /^pay_[A-Za-z0-9]{6,30}$/.test(payId.trim());

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-12 pt-[max(1rem,env(safe-area-inset-top))]">
      <CalmHeader title={t.settings} back={t.back2} href="/today" />

      <Section title={t.setLang}>
        <div className="grid grid-cols-2 gap-1 rounded-full bg-surface-2 p-1" role="radiogroup" aria-label={t.setLang}>
          {(["ta", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={lang === l}
              onClick={() => setState({ lang: l })}
              className={`min-h-12 rounded-full text-base font-semibold ${lang === l ? "bg-surface text-ink shadow-sm" : "text-ink-2"}`}
            >
              {l === "ta" ? "தமிழ்" : "English"}
            </button>
          ))}
        </div>
      </Section>

      <Section id="reminders" title={t.setReminders}>
        <p className="mb-3 text-sm text-ink-2">{t.setRemindersBody}</p>
        <Toggle on={state.remindersOn} label={t.setOn} onChange={(v) => setState({ remindersOn: v })} />
        {state.remindersOn ? (
          <>
            <div className="mt-3 grid grid-cols-1 gap-3 min-[350px]:grid-cols-2">
              <TextField id="rem-m" type="time" label={`🌞 ${t.setMorning}`} value={state.morning} onChange={(e) => e.target.value && setState({ morning: e.target.value })} />
              <TextField id="rem-e" type="time" label={`🌙 ${t.setEvening}`} value={state.evening} onChange={(e) => e.target.value && setState({ evening: e.target.value })} />
            </div>
            <div className="mt-3 rounded-card border-2 border-line bg-surface p-4">
              {perm === "granted" ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-ink">{t.notifyOn}</p>
                  <GhostButton className="-mr-3 text-leaf" onClick={test}>{t.notifyTest}</GhostButton>
                </div>
              ) : perm === "denied" ? (
                <p className="text-ink-2">{t.notifyBlocked}</p>
              ) : perm === "none" ? (
                <p className="text-ink-2">{t.notifyNone}</p>
              ) : (
                <PrimaryButton onClick={allow}>{t.notifyAllow}</PrimaryButton>
              )}
              <p className="mt-3 text-sm text-ink-2">{t.notifyTip}</p>
              <button
                type="button"
                onClick={downloadIcs}
                className="mt-3 flex min-h-12 w-full items-center justify-center rounded-full border-2 border-line text-base font-semibold text-ink"
              >
                {t.calendarAdd}
              </button>
            </div>
          </>
        ) : null}
        <div className="mt-3">
          <Toggle on={state.voiceOn} label={`🗣️ ${t.setVoice}`} onChange={(v) => setState({ voiceOn: v })} />
        </div>
        <div className="mt-3">
          <Toggle on={state.sfxOn} label={`🐦 ${t.setSfx}`} onChange={(v) => setState({ sfxOn: v })} />
        </div>
      </Section>

      <Section id="premium" title={t.premiumTitle}>
        <div className="overflow-hidden rounded-sheet border-2 border-turmeric bg-surface p-5">
          {premium ? (
            <div className="flex items-center gap-3">
              <Kili size={72} mode="happy" />
              <div className="min-w-0">
                <p className="text-lg font-bold text-ink">{t.premiumOn}</p>
                <p className="break-all text-sm text-ink-2">{t.premiumId(state.premium!.paymentId)}</p>
              </div>
            </div>
          ) : (
            <>
              <p className="text-ink">{t.premiumBody}</p>
              <ul className="mt-3 space-y-2">
                {PREMIUM_LIST.map((k) => (
                  <li key={k} className="text-base font-medium text-ink">{t.premiumPerks[k]}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-ink-2">{t.premiumFree}</p>
              <PrimaryButton className="mt-4" onClick={buy} disabled={busy}>{busy ? t.buying : t.buyUnlock}</PrimaryButton>
            </>
          )}
          {msg ? <p role="status" className="mt-3 rounded-2xl bg-surface-2 px-4 py-3 text-ink">{msg}</p> : null}
        </div>
        {!premium ? (
          <details className="mt-3 rounded-card border-2 border-line bg-surface px-4 py-3">
            <summary className="min-h-8 cursor-pointer text-base font-semibold text-ink">{t.restoreTitle}</summary>
            <p className="mt-2 text-sm text-ink-2">{t.restoreBody}</p>
            <div className="mt-3 flex gap-2">
              <input
                aria-label="Payment ID"
                value={payId}
                onChange={(e) => setPayId(e.target.value)}
                placeholder="pay_…"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                className="min-h-12 min-w-0 flex-1 rounded-2xl border-2 border-line bg-bg px-3 text-base text-ink focus:border-leaf focus:outline-none"
              />
              <button type="button" disabled={!validPay || busy} onClick={restore} className="min-h-12 shrink-0 rounded-full bg-leaf px-4 font-semibold text-leaf-ink disabled:opacity-40">
                {t.restore}
              </button>
            </div>
          </details>
        ) : null}
      </Section>

      <Section id="data" title={t.myData}>
        <p className="mb-3 text-sm text-ink-2">{t.myDataBody}</p>
        <Link href="/privacy" className="flex min-h-14 items-center justify-between rounded-card border-2 border-line bg-surface px-4 text-base font-medium text-ink">
          <span className="min-w-0">{t.privacyLink}</span>
          <span aria-hidden="true">›</span>
        </Link>
        <button type="button" onClick={exportData} className="mt-3 flex min-h-14 w-full items-center rounded-card border-2 border-line bg-surface px-4 text-left text-base font-medium text-ink">
          {t.exportData}
        </button>
        <button type="button" onClick={() => setConfirmDelete(true)} className="mt-3 flex min-h-14 w-full items-center rounded-card border-2 border-kumkum/40 bg-surface px-4 text-left text-base font-semibold text-kumkum">
          {t.deleteAll}
        </button>
      </Section>

      <Section title={t.setAccount}>
        <Link href="/signin" className="flex min-h-14 items-center justify-between rounded-card border-2 border-line bg-surface px-4 text-base font-medium text-ink">
          <span className="min-w-0">{t.saveProgress}</span>
          <span aria-hidden="true">›</span>
        </Link>
        <Link href="/help" className="mt-3 flex min-h-14 items-center justify-between rounded-card border-2 border-line bg-surface px-4 text-base font-medium text-ink">
          <span className="min-w-0">🤝 {t.helpTitle}</span>
          <span aria-hidden="true">›</span>
        </Link>
      </Section>

      {testMode ? (
        <Section title={t.testTools}>
          <div className="grid gap-2 text-sm">
            <button type="button" className="min-h-11 rounded-full border-2 border-line" onClick={() => setState({ dayOffset: state.dayOffset + 1 })}>
              {t.nextDay} ({today})
            </button>
            <button
              type="button"
              className="min-h-11 rounded-full border-2 border-line"
              onClick={() => {
                const i = FESTIVALS.findIndex((x) => x.key === state.festivalPreview);
                setState({ festivalPreview: i + 1 < FESTIVALS.length ? FESTIVALS[i + 1].key : null });
              }}
            >
              {t.previewFestival}
              {state.festivalPreview ? `: ${state.festivalPreview}` : ""}
            </button>
            <button type="button" className="min-h-11 rounded-full border-2 border-line" onClick={() => { resetState(); router.replace("/onboarding"); }}>
              {t.restartOnboarding}
            </button>
          </div>
        </Section>
      ) : null}

      <Sheet open={confirmDelete} onClose={() => setConfirmDelete(false)} title={t.deleteTitle} closeLabel={t.close}>
        <p className="mt-2 text-ink">{t.deleteBody}</p>
        <div className="mt-5 grid gap-2">
          <button type="button" onClick={deleteAll} className="min-h-14 rounded-full bg-kumkum text-lg font-semibold text-bg">
            {t.deleteYes}
          </button>
          <GhostButton onClick={() => setConfirmDelete(false)}>{t.deleteNo}</GhostButton>
        </div>
      </Sheet>
    </main>
  );
}
