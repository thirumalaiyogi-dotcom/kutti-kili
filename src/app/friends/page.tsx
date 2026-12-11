"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { todayKey, updateState } from "@/lib/store";
import { useT } from "@/lib/useT";
import {
  VIBE_EMOJI, acceptFriend, markVibesSeen, normaliseCode, prettyCode, receiveVibe, removeFriend,
  STAGE_SIZE, sampleFriends, sampleNest, sampleReply, sendVibe, type Friend, type VibeKey,
} from "@/lib/social";
import { Kili, type Wear } from "@/components/Kili";
import { BottomNav } from "@/components/BottomNav";
import { VibeSheet } from "@/components/VibeSheet";

export default function Friends() {
  const { t, lang, state } = useT();
  const [code, setCode] = useState("");
  const [note, setNote] = useState<{ kind: "bad" | "info"; msg: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [to, setTo] = useState<Friend | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // opening the page marks vibes as seen (after a moment, so new ones still stand out)
  const unseen = state?.vibesIn.filter((v) => !v.seen).length ?? 0;
  useEffect(() => {
    if (!unseen) return;
    const id = window.setTimeout(() => updateState(markVibesSeen), 4000);
    return () => window.clearTimeout(id);
  }, [unseen]);

  if (!state) return <main className="min-h-dvh" />;
  const today = todayKey(state);
  const mine = prettyCode(state.myCode);
  const incoming = state.friends.filter((f) => f.status === "incoming");
  const friends = state.friends.filter((f) => f.status === "accepted");
  const hasSample = state.friends.some((f) => f.sample);
  const nameOf = (id: string) => state.friends.find((f) => f.id === id)?.name ?? "";

  const add = () => {
    const c = normaliseCode(code);
    if (!c) return setNote({ kind: "bad", msg: t.codeBad });
    setNote({ kind: "info", msg: t.noServer });
  };

  const share = async () => {
    const text = t.shareCodeText(mine, location.origin);
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        /* closed the sheet */
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(mine);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  const send = (k: VibeKey) => {
    if (!to) return;
    const f = to;
    updateState((s) => sendVibe(s, f.id, k, today));
    setTo(null);
    setToast(t.vibeSent);
    window.setTimeout(() => setToast(null), 2200);
    if (f.sample) {
      window.setTimeout(() => {
        updateState((s) => receiveVibe(s, { id: `v${Date.now()}`, from: f.id, key: sampleReply(k), at: Date.now(), seen: false }));
      }, 3000);
    }
  };

  const loadSample = () =>
    updateState((s) => ({
      ...s,
      friends: [...s.friends.filter((f) => !f.sample), ...sampleFriends(lang, today)],
      nest: s.nest ?? sampleNest(lang),
      vibesIn: [{ id: "v-sample", from: "s-akka", key: "saapitiya" as const, at: Date.now(), seen: false }, ...s.vibesIn],
    }));

  const clearSample = () =>
    updateState((s) => ({
      ...s,
      friends: s.friends.filter((f) => !f.sample),
      nest: s.nest?.sample ? null : s.nest,
      vibesIn: s.vibesIn.filter((v) => !v.from.startsWith("s-")),
    }));

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <h1 className="mt-2 text-[1.6rem] font-bold tracking-tight text-ink">{t.friendsTitle}</h1>
      <p className="mt-1 text-ink-2">{t.friendsBody}</p>

      {state.vibesIn.length ? (
        <section className="mt-4" aria-label={t.inbox}>
          <h2 className="mb-2 text-sm font-bold text-ink-2">{t.inbox}</h2>
          <ul className="grid gap-2">
            {state.vibesIn.slice(0, 4).map((v) => (
              <li key={v.id} className={`pop-in flex items-center gap-3 rounded-card px-4 py-3 ${v.seen ? "bg-surface" : "bg-turmeric-soft"}`}>
                <span className="text-2xl" aria-hidden="true">{VIBE_EMOJI[v.key]}</span>
                <span className="font-medium text-ink">{t.vibeFrom(nameOf(v.from), t.vibes[v.key])}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-4 rounded-card bg-leaf-soft p-4">
        <p className="text-sm font-medium text-ink-2">{t.myCodeLabel}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-[1.6rem] font-bold tracking-wider text-ink tabular-nums">{mine}</p>
          <button type="button" onClick={copy} className="min-h-11 rounded-full bg-surface px-4 text-sm font-semibold text-ink">
            {copied ? t.copied : t.copy}
          </button>
        </div>
        <button type="button" onClick={share} className="mt-3 flex min-h-12 w-full items-center justify-center rounded-full bg-leaf px-5 font-semibold text-leaf-ink">
          {t.shareCode}
        </button>
      </section>

      <form className="mt-3 flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <label className="min-w-0 flex-1">
          <span className="mb-1 block text-sm font-medium text-ink-2">{t.addFriendLabel}</span>
          <input
            value={code}
            onChange={(e) => { setCode(e.target.value); setNote(null); }}
            placeholder="KILI-ABC123"
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={14}
            className="min-h-12 w-full rounded-2xl border-2 border-line bg-surface px-3 text-base uppercase tracking-wide text-ink placeholder:normal-case placeholder:text-ink-2/60 focus:border-leaf focus:outline-none"
          />
        </label>
        <button type="submit" disabled={!code.trim()} className="min-h-12 shrink-0 rounded-full bg-leaf px-5 font-semibold text-leaf-ink disabled:opacity-40">
          {t.addFriend}
        </button>
      </form>
      {note ? (
        <div role="status" className={`mt-2 rounded-card px-4 py-3 text-sm text-ink ${note.kind === "bad" ? "bg-kumkum/10" : "bg-turmeric-soft"}`}>
          <p>{note.msg}</p>
          {note.kind === "info" && !hasSample ? (
            <button type="button" onClick={() => { loadSample(); setNote(null); }} className="mt-2 min-h-11 rounded-full bg-surface px-4 font-semibold text-ink">
              {t.trySample}
            </button>
          ) : null}
        </div>
      ) : null}

      {incoming.length ? (
        <section className="mt-5">
          <h2 className="mb-2 text-lg font-bold text-ink">{t.requests}</h2>
          <ul className="grid gap-2">
            {incoming.map((f) => (
              <li key={f.id} className="rounded-card border-2 border-turmeric bg-surface px-4 py-3">
                <div className="flex items-center gap-3">
                  <Kili size={44} mode="still" />
                  <span className="min-w-0 flex-1 font-bold text-ink">
                    {f.name} {f.sample ? <SampleTag t={t} /> : null}
                  </span>
                </div>
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => updateState((s) => acceptFriend(s, f.id))} className="min-h-11 flex-1 rounded-full bg-leaf px-4 font-semibold text-leaf-ink">
                    {t.accept}
                  </button>
                  <button type="button" onClick={() => updateState((s) => removeFriend(s, f.id))} className="min-h-11 flex-1 rounded-full border-2 border-line px-3 font-medium text-ink-2">
                    {t.decline}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Link href="/friends/nest" className="mt-5 flex min-h-16 items-center gap-4 rounded-card bg-turmeric-soft px-4 py-3">
        <span className="text-3xl" aria-hidden="true">🪺</span>
        <span className="min-w-0">
          <span className="block text-[1.05rem] font-bold text-ink">{state.nest ? state.nest.name : t.nestTitle}</span>
          <span className="block text-sm text-ink-2">{state.nest ? t.nestTitle : t.nestBody}</span>
        </span>
      </Link>

      <section className="mt-5">
        <h2 className="mb-2 text-lg font-bold text-ink">{t.friendsList}</h2>
        {friends.length ? (
          <ul className="grid gap-2">
            {friends.map((f) => {
              const here = f.hereOn.includes(today);
              return (
                <li key={f.id} className="flex min-w-0 items-center gap-3 rounded-card border-2 border-line bg-surface px-3 py-2.5">
                  <span className="flex h-16 w-14 shrink-0 items-end justify-center">
                    <Kili size={STAGE_SIZE[f.stage]} mode="still" wear={f.wear as Wear} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-ink">
                      {f.name} {f.sample ? <SampleTag t={t} /> : null}
                    </span>
                    <span className="block truncate text-sm text-ink-2">🦜 {f.kiliName} · {t.stages[f.stage]}</span>
                    <span className={`block text-xs font-semibold ${here ? "text-leaf" : "text-ink-2"}`}>{here ? t.hereToday : t.notYet}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setTo(f)}
                    aria-label={`${t.sendVibe}: ${f.name}`}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-leaf-soft text-xl"
                  >
                    <span aria-hidden="true">💌</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-ink-2">{t.noFriends}</p>
        )}
      </section>

      <div className="mt-6 flex justify-center">
        {hasSample ? (
          <button type="button" onClick={clearSample} className="min-h-11 rounded-full px-4 text-sm font-medium text-ink-2 underline">
            {t.clearSample}
          </button>
        ) : (
          <button type="button" onClick={loadSample} className="min-h-11 rounded-full px-4 text-sm font-medium text-ink-2 underline">
            {t.trySample}
          </button>
        )}
      </div>

      {toast ? (
        <p role="status" className="pop-in fixed inset-x-0 bottom-24 mx-auto w-fit rounded-full bg-ink px-5 py-2.5 font-semibold text-bg shadow-lg">
          {toast}
        </p>
      ) : null}

      <VibeSheet t={t} state={state} friend={to} today={today} onClose={() => setTo(null)} onSend={send} />
      <BottomNav />
    </main>
  );
}

function SampleTag({ t }: { t: { sampleTag: string } }) {
  return <span className="ml-1 rounded-full bg-surface-2 px-2 py-0.5 align-middle text-[0.68rem] font-semibold text-ink-2">{t.sampleTag}</span>;
}
