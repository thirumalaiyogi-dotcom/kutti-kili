"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/useT";
import { getSupabase } from "@/lib/supabase/client";
import { Kili } from "@/components/Kili";
import { GhostButton, PrimaryButton, TextField } from "@/components/ui";

type Status = { kind: "idle" } | { kind: "info"; msg: string } | { kind: "error"; msg: string };

export default function SignIn() {
  const { t, state } = useT();
  const router = useRouter();
  const sb = getSupabase();
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>(sb ? { kind: "idle" } : { kind: "info", msg: "" });

  const digits = phone.replace(/\D/g, "");
  const validPhone = /^[6-9]\d{9}$/.test(digits);

  async function sendOtp() {
    if (!sb) return;
    const { error } = await sb.auth.signInWithOtp({ phone: `+91${digits}` });
    if (error) setStatus({ kind: "error", msg: error.message });
    else setOtpSent(true);
  }
  async function verifyOtp() {
    if (!sb) return;
    const { error } = await sb.auth.verifyOtp({ phone: `+91${digits}`, token: otp, type: "sms" });
    if (error) setStatus({ kind: "error", msg: error.message });
    else router.replace("/today");
  }
  async function google() {
    if (!sb) return;
    await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/today` } });
  }
  async function magicLink() {
    if (!sb) return;
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/today` } });
    setStatus(error ? { kind: "error", msg: error.message } : { kind: "info", msg: t.sent });
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="mt-6 flex justify-center">
        <Kili size={110} title={state?.kiliName || t.kiliDefault} />
      </div>
      <h1 className="mt-4 text-[1.75rem] font-bold tracking-tight text-ink">{t.signinTitle}</h1>
      <p className="mt-2 text-[1.05rem] text-ink-2">{t.signinBody}</p>

      {!sb ? (
        <p role="status" className="mt-4 rounded-card bg-turmeric-soft px-4 py-3 text-sm text-ink">
          {t.notConfigured}
        </p>
      ) : null}

      <form
        className="mt-6 grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (otpSent) verifyOtp();
          else sendOtp();
        }}
      >
        <div className="flex items-end gap-2">
          <span className="flex min-h-14 items-center rounded-card bg-surface-2 px-3 text-lg font-semibold text-ink-2" aria-hidden="true">
            +91
          </span>
          <div className="flex-1">
            <TextField
              id="phone"
              label={t.phone}
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={11}
              placeholder="98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>
        {otpSent ? (
          <TextField
            id="otp"
            label={t.otp}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          />
        ) : null}
        <PrimaryButton type="submit" disabled={!sb || (otpSent ? otp.length !== 6 : !validPhone)}>
          {otpSent ? t.verify : t.sendOtp}
        </PrimaryButton>
      </form>

      <div className="my-5 flex items-center gap-3 text-sm text-ink-2" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />
        {t.or}
        <span className="h-px flex-1 bg-line" />
      </div>

      <button
        type="button"
        onClick={google}
        disabled={!sb}
        className="flex min-h-14 w-full items-center justify-center gap-3 rounded-full border-2 border-line bg-surface text-base font-semibold text-ink disabled:opacity-40"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
          <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
          <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
          <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
        </svg>
        {t.google}
      </button>

      <form
        className="mt-3 grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          magicLink();
        }}
      >
        <TextField id="email" type="email" label={t.emailLabel} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button
          type="submit"
          disabled={!sb || !email.includes("@")}
          className="flex min-h-14 w-full items-center justify-center rounded-full border-2 border-line bg-surface text-base font-semibold text-ink disabled:opacity-40"
        >
          {t.email}
        </button>
      </form>

      {status.kind !== "idle" && status.msg ? (
        <p role="status" className={`mt-4 text-center text-sm ${status.kind === "error" ? "text-kumkum" : "text-leaf"}`}>
          {status.msg}
        </p>
      ) : null}

      <GhostButton type="button" className="mx-auto mt-auto pt-6" onClick={() => router.back()}>
        {t.later}
      </GhostButton>
    </main>
  );
}
