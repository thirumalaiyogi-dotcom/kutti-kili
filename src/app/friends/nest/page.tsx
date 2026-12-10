"use client";

import { useState } from "react";
import { todayKey, updateState } from "@/lib/store";
import { useT } from "@/lib/useT";
import {
  STAGE_SIZE, addToNest, createNest, makeCode, nestWeek, normaliseCode, receiveVibe, sampleReply, sendVibe,
  type Friend, type VibeKey,
} from "@/lib/social";
import { Kili, type Wear } from "@/components/Kili";
import { CalmHeader } from "@/components/CalmHeader";
import { VibeSheet } from "@/components/VibeSheet";
import { PrimaryButton } from "@/components/ui";

export default function NestPage() {
  const { t, state } = useT();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [to, setTo] = useState<Friend | null>(null);
  if (!state) return <main className="min-h-dvh" />;
  const today = todayKey(state);
  const nest = state.nest;

  if (!nest) {
    return (
      <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
        <CalmHeader title={t.nestTitle} back={t.back2} href="/friends" />
        <p className="mt-1 text-ink-2">{t.nestBody}</p>
        <div className="mt-4 flex justify-center"><NestArt progress={0.15} /></div>
        <form className="mt-4 grid gap-3 rounded-card bg-surface p-4" onSubmit={(e) => { e.preventDefault(); if (name.trim()) updateState((s) => createNest(s, name, makeCode())); }}>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-ink-2">{t.nestNameLabel}</span>
            <input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder={t.nestNamePlaceholder}
              className="min-h-12 w-full rounded-2xl border-2 border-line bg-bg px-3 text-base text-ink placeholder:text-ink-2/60 focus:border-leaf focus:outline-none" />
          </label>
          <PrimaryButton type="submit" disabled={!name.trim()}>{t.nestCreate}</PrimaryButton>
        </form>
        <form className="mt-3 flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); setNote(normaliseCode(code) ? t.noServer : t.codeBad); }}>
          <label className="min-w-0 flex-1">
            <span className="mb-1 block text-sm font-medium text-ink-2">{t.nestJoinLabel}</span>
            <input value={code} maxLength={14} onChange={(e) => { setCode(e.target.value); setNote(null); }} placeholder="ABC123" autoCapitalize="characters"
              className="min-h-12 w-full rounded-2xl border-2 border-line bg-surface px-3 text-base uppercase text-ink placeholder:text-ink-2/60 focus:border-leaf focus:outline-none" />
          </label>
          <button type="submit" disabled={!code.trim()} className="min-h-12 shrink-0 rounded-full border-2 border-leaf px-5 font-semibold text-leaf disabled:opacity-40">{t.nestJoin}</button>
        </form>
        {note ? <p role="status" className="mt-2 rounded-card bg-turmeric-soft px-4 py-3 text-sm text-ink">{note}</p> : null}
      </main>
    );
  }

  const week = nestWeek(nest, state.friends, { id: "me", done: state.done }, today);
  const members = nest.members.map((id) => state.friends.find((f) => f.id === id)).filter((f): f is Friend => Boolean(f));
  const canAdd = state.friends.filter((f) => f.status === "accepted" && !nest.members.includes(f.id));
  const goalsOf = (id: string) => week.byMember.find((m) => m.id === id)?.goals ?? 0;

  const send = (k: VibeKey) => {
    if (!to) return;
    const f = to;
    updateState((s) => sendVibe(s, f.id, k, today));
    setTo(null);
    if (f.sample) window.setTimeout(() => updateState((s) => receiveVibe(s, { id: `v${Date.now()}`, from: f.id, key: sampleReply(k), at: Date.now(), seen: false })), 3000);
  };

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
      <CalmHeader title={nest.name} back={t.back2} href="/friends" />
      <p className="mt-1 text-sm text-ink-2">{t.nestInvite}: <span className="font-bold tracking-wider text-ink">{nest.code}</span></p>

      <section className="mt-4 rounded-card bg-surface p-4 text-center">
        <div className="flex justify-center"><NestArt progress={week.progress} /></div>
        <p className="mt-2 text-lg font-bold text-ink">{t.nestPot(Math.min(week.total, week.goal), week.goal)}</p>
        <div className="mx-auto mt-2 h-3 w-full overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={week.goal} aria-valuenow={week.total}>
          <div className="h-full rounded-full bg-turmeric transition-all" style={{ width: `${week.progress * 100}%` }} />
        </div>
        {week.progress >= 1 ? <p className="pop-in mt-2 font-semibold text-leaf">{t.nestFull}</p> : null}
      </section>

      <h2 className="mb-2 mt-5 text-lg font-bold text-ink">{t.nestMembers}</h2>
      <ul className="grid gap-2">
        <li className="flex items-center gap-3 rounded-card border-2 border-leaf bg-leaf-soft px-3 py-2.5">
          <span className="flex h-16 w-14 shrink-0 items-end justify-center"><Kili size={54} mode="still" wear={state.wearing as Wear} /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-ink">{t.you}{state.name ? ` (${state.name})` : ""}</span>
            <span className="block text-sm text-ink-2">{t.goalsWeek(goalsOf("me"))}</span>
          </span>
        </li>
        {members.map((f) => (
          <li key={f.id} className="flex min-w-0 items-center gap-3 rounded-card border-2 border-line bg-surface px-3 py-2.5">
            <span className="flex h-16 w-14 shrink-0 items-end justify-center"><Kili size={STAGE_SIZE[f.stage]} mode="still" wear={f.wear as Wear} /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold text-ink">{f.name}</span>
              <span className="block text-sm text-ink-2">{t.goalsWeek(goalsOf(f.id))}</span>
              <span className={`block text-xs font-semibold ${f.hereOn.includes(today) ? "text-leaf" : "text-ink-2"}`}>{f.hereOn.includes(today) ? t.hereToday : t.notYet}</span>
            </span>
            <button type="button" onClick={() => setTo(f)} aria-label={`${t.sendVibe}: ${f.name}`} className="flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-full bg-leaf-soft px-3 text-lg">💌</button>
          </li>
        ))}
      </ul>

      {canAdd.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {canAdd.map((f) => (
            <button key={f.id} type="button" onClick={() => updateState((s) => addToNest(s, f.id))} className="min-h-11 rounded-full border-2 border-dashed border-line px-4 text-sm font-medium text-ink-2">
              + {f.name} · {t.addToNest}
            </button>
          ))}
        </div>
      ) : null}

      <p className="mt-5 text-sm text-ink-2">🔒 {t.nestPrivacy}</p>
      <button type="button" onClick={() => updateState((s) => ({ ...s, nest: null }))} className="mt-4 min-h-11 rounded-full px-2 text-sm font-medium text-kumkum">
        {t.leaveNest}
      </button>

      <VibeSheet t={t} state={state} friend={to} today={today} onClose={() => setTo(null)} onSend={send} />
    </main>
  );
}

/** A woven nest holding a clay pot that fills with grain. Original art. */
function NestArt({ progress }: { progress: number }) {
  const fillTop = 112 - 52 * progress;
  return (
    <svg viewBox="0 0 200 150" width="200" height="150" aria-hidden="true">
      <defs>
        <clipPath id="pot-in"><path d="M70 66 Q62 92 72 112 Q100 128 128 112 Q138 92 130 66 Z" /></clipPath>
      </defs>
      <ellipse cx="100" cy="140" rx="80" ry="8" fill="var(--kili-shadow)" />
      {/* pot */}
      <path d="M70 66 Q62 92 72 112 Q100 128 128 112 Q138 92 130 66 Z" fill="#c8693f" />
      <rect x="60" y={fillTop} width="80" height="70" fill="var(--turmeric)" clipPath="url(#pot-in)" opacity=".9" />
      {progress > 0.05 ? [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={80 + i * 10} cy={fillTop + 3 + (i % 2) * 3} r="2.4" fill="#fff3c4" clipPath="url(#pot-in)" />) : null}
      <path d="M66 60 h68 v8 h-68 z" rx="3" fill="#a9532f" />
      <path d="M74 84 Q100 92 126 84" stroke="#f6e3c8" strokeWidth="2.5" fill="none" strokeDasharray="2 5" strokeLinecap="round" />
      {/* nest */}
      <path d="M22 106 Q100 160 178 106 Q170 136 100 140 Q30 136 22 106 Z" fill="#9b6b3f" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${28 + i * 4} ${110 + i * 6} Q100 ${150 + i * 2} ${172 - i * 4} ${110 + i * 6}`} stroke="#c4935f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      ))}
      <path d="M30 104 l-10 -8 M170 104 l10 -8 M40 112 l-14 -2 M160 112 l14 -2" stroke="#9b6b3f" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
