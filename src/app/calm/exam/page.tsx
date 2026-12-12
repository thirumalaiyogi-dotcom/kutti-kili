"use client";

import { useEffect, useState } from "react";
import { setState, todayKey, updateState } from "@/lib/store";
import { useT } from "@/lib/useT";
import { mmss, nextBlock, pause, resume, startFocus, timeLeft, upcomingExams } from "@/lib/calm";
import { chime } from "@/lib/sounds";
import { Kili, type Wear } from "@/components/Kili";
import { CalmHeader } from "@/components/CalmHeader";
import { useRouter } from "next/navigation";
import { presetOpen } from "@/lib/premium";
import { LockTag, UNLOCK_HREF } from "@/components/Lock";
import { PrimaryButton, GhostButton } from "@/components/ui";

const PRESETS: [number, number][] = [
  [25, 5],
  [50, 10],
];

export default function Exam() {
  const { t, state } = useT();
  const router = useRouter();
  const [now, setNow] = useState(0);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [preset, setPreset] = useState(0);

  const timer = state?.timer ?? null;
  const running = Boolean(timer && timer.endsAt !== null);

  // read the clock after mount (not during prerender)
  useEffect(() => {
    const id = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [running]);

  // roll over to the next block when time is up (also after the phone slept)
  useEffect(() => {
    if (!now || !state?.timer || state.timer.endsAt === null || now < state.timer.endsAt) return;
    const today = todayKey(state);
    chime(0.4);
    updateState((s) => {
      if (!s.timer) return s;
      const { timer: next, finishedFocus } = nextBlock(s.timer, Date.now());
      return {
        ...s,
        timer: next,
        focusDone: finishedFocus ? { ...s.focusDone, [today]: (s.focusDone[today] ?? 0) + 1 } : s.focusDone,
      };
    });
  }, [now, state]);

  if (!state) return <main className="min-h-dvh" />;
  const today = todayKey(state);
  const exams = upcomingExams(state.exams, today);
  const left = timer && now ? timeLeft(timer, now) : timer ? timer.leftMs : PRESETS[preset][0] * 60_000;
  const total = timer ? (timer.kind === "focus" ? timer.focusMin : timer.breakMin) * 60_000 : left;
  const frac = 1 - left / total;
  const R = 92;
  const C = 2 * Math.PI * R;
  const isBreak = timer?.kind === "break";

  const addExam = () => {
    if (!name.trim() || !date) return;
    setState({ exams: [...state.exams, { id: `e${Date.now()}`, name: name.trim(), date }] });
    setName("");
    setDate("");
  };

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
      <CalmHeader title={t.examTitle} back={t.back2} />
      <p className="mt-1 text-ink-2">{t.examBody}</p>

      <section className="mt-5 rounded-card bg-surface p-5 text-center">
        <p className={`text-sm font-bold ${isBreak ? "text-turmeric" : "text-leaf"}`}>{isBreak ? t.breakNow : t.focusNow}</p>
        <div className="relative mx-auto mt-2 aspect-square w-full max-w-[220px]">
          <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="100" cy="100" r={R} fill="none" stroke="var(--line)" strokeWidth="8" />
            <circle
              cx="100" cy="100" r={R} fill="none"
              stroke={isBreak ? "var(--turmeric)" : "var(--leaf)"}
              strokeWidth="8" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - frac)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Kili size={72} mode={running ? "idle" : "still"} wear={state.wearing as Wear} />
            <p className="text-[2.2rem] font-bold tabular-nums leading-none text-ink" role="timer" aria-live="off">{mmss(left)}</p>
          </div>
        </div>
        <p className="mt-3 min-h-12 text-ink">{timer ? (isBreak ? t.breakLine : t.focusLine) : ""}</p>

        {!timer ? (
          <>
            <div className="mb-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label={t.focusNow}>
              {PRESETS.map(([f, b], i) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={preset === i}
                  onClick={() => (presetOpen(state, i) ? setPreset(i) : router.push(UNLOCK_HREF))}
                  className={`min-h-12 rounded-2xl border-2 text-base font-medium ${preset === i ? "border-leaf bg-leaf-soft text-ink" : "border-line bg-surface text-ink-2"}`}
                >
                  {f} + {b}{presetOpen(state, i) ? null : <> <LockTag label={t.locked} /></>}
                </button>
              ))}
            </div>
            <PrimaryButton onClick={() => { setNow(Date.now()); setState({ timer: startFocus(...PRESETS[preset], Date.now()) }); }}>
              {t.startFocus}
            </PrimaryButton>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <PrimaryButton className="!px-3 !text-base" onClick={() => { const n = Date.now(); setNow(n); setState({ timer: running ? pause(timer, n) : resume(timer, n) }); }}>
              {running ? t.pause : t.resume}
            </PrimaryButton>
            <GhostButton className="min-h-14 border-2 border-line !px-3" onClick={() => setState({ timer: null })}>{t.reset}</GhostButton>
          </div>
        )}
        {state.focusDone[today] ? <p className="mt-3 text-sm font-medium text-ink-2">{t.focusToday(state.focusDone[today])} 🌾</p> : null}
      </section>

      <h2 className="mt-7 text-lg font-bold text-ink">{t.examsTitle}</h2>
      {exams.length ? (
        <ul className="mt-2 grid gap-2">
          {exams.map((e) => (
            <li key={e.id} className={`flex items-center gap-3 rounded-card border-2 px-4 py-3 ${e.daysLeft <= 3 ? "border-turmeric bg-turmeric-soft" : "border-line bg-surface"}`}>
              <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-surface-2">
                <span className="text-xl font-bold tabular-nums leading-none text-ink">{e.daysLeft}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold text-ink">{e.name}</span>
                <span className="block text-sm text-ink-2">{t.daysLeft(e.daysLeft)}</span>
              </span>
              <button
                type="button"
                onClick={() => setState({ exams: state.exams.filter((x) => x.id !== e.id) })}
                className="min-h-11 shrink-0 rounded-full px-3 text-sm font-medium text-ink-2"
              >
                {t.remove}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-ink-2">{t.examEmpty}</p>
      )}

      <form
        className="mt-4 grid grid-cols-[1fr_auto] gap-2 rounded-card bg-surface p-3"
        onSubmit={(e) => { e.preventDefault(); addExam(); }}
      >
        <label className="col-span-2 block">
          <span className="mb-1 block text-sm font-medium text-ink-2">{t.examName}</span>
          <input
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.examNamePlaceholder}
            className="min-h-12 w-full rounded-2xl border-2 border-line bg-bg px-3 text-base text-ink placeholder:text-ink-2/60 focus:border-leaf focus:outline-none"
          />
        </label>
        <label className="block min-w-0">
          <span className="mb-1 block text-sm font-medium text-ink-2">{t.examDate}</span>
          <input
            type="date"
            value={date}
            min={today}
            onChange={(e) => setDate(e.target.value)}
            className="min-h-12 w-full min-w-0 rounded-2xl border-2 border-line bg-bg px-3 text-base text-ink focus:border-leaf focus:outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={!name.trim() || !date}
          className="mt-6 min-h-12 self-start rounded-full bg-leaf px-5 text-base font-semibold text-leaf-ink disabled:opacity-40"
        >
          {t.addExam}
        </button>
      </form>
    </main>
  );
}
