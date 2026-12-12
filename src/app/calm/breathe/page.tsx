"use client";

import { useEffect, useRef, useState } from "react";
import { logCalm, setState, todayKey } from "@/lib/store";
import { useT } from "@/lib/useT";
import { useRouter } from "next/navigation";
import { patternOpen } from "@/lib/premium";
import { LockTag, UNLOCK_HREF } from "@/components/Lock";
import { PATTERNS, breathAt, cyclesFor, cycleLength, type BreathPattern, type BreathPhase } from "@/lib/calm";
import { chime, speak, stopSpeaking, tamilVoice } from "@/lib/sounds";
import { Kili, type Wear } from "@/components/Kili";
import { CalmHeader } from "@/components/CalmHeader";
import { PrimaryButton, GhostButton } from "@/components/ui";

const MINUTES = [1, 3, 5];

export default function Breathe() {
  const { t, lang, state } = useT();
  const router = useRouter();
  const [pattern, setPattern] = useState<BreathPattern>(PATTERNS[0]);
  const [minutes, setMinutes] = useState(1);
  const [run, setRun] = useState<"ready" | "running" | "done">("ready");
  const [now, setNow] = useState(0);
  const [hasVoice, setHasVoice] = useState(() => typeof window === "undefined" || "speechSynthesis" in window);
  const started = useRef(0);
  const lastPhase = useRef<string>("");

  // voices load late on some phones
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const check = () => setHasVoice(Boolean(tamilVoice(lang)));
    const first = window.setTimeout(check, 0);
    window.speechSynthesis.addEventListener("voiceschanged", check);
    return () => {
      window.clearTimeout(first);
      window.speechSynthesis.removeEventListener("voiceschanged", check);
    };
  }, [lang]);

  const total = cyclesFor(pattern, minutes) * cycleLength(pattern);

  useEffect(() => {
    if (run !== "running") return;
    let raf = 0;
    const loop = () => {
      const s = (performance.now() - started.current) / 1000;
      setNow(s);
      if (s >= total) {
        setRun("done");
        chime();
        stopSpeaking();
        if (state) logCalm(todayKey(state));
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [run, total, state]);

  useEffect(() => () => stopSpeaking(), []);

  const at = breathAt(pattern, Math.min(now, total - 0.001));
  const words: Record<BreathPhase, string> = { in: t.breathIn, hold: t.breathHold, out: t.breathOut };

  // speak once per phase change
  useEffect(() => {
    if (run !== "running" || !state?.voiceOn) return;
    const key = `${at.cycle}-${at.phase}`;
    if (key === lastPhase.current) return;
    lastPhase.current = key;
    speak(words[at.phase], lang);
  });

  if (!state) return <main className="min-h-dvh" />;
  const kiliName = state.kiliName || t.kiliDefault;
  const big = run === "running" ? at.phase !== "out" : false;
  const phaseLen = at.phase === "in" ? pattern.in : at.phase === "hold" ? pattern.hold : pattern.out;
  const roundsLeft = Math.max(0, Math.round((total - now) / cycleLength(pattern)));

  const begin = () => {
    started.current = performance.now();
    lastPhase.current = "";
    setNow(0);
    setRun("running");
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-8 pt-[max(1rem,env(safe-area-inset-top))]">
      <CalmHeader title={t.breatheTitle} back={t.back2} />

      <div className={`relative mx-auto flex aspect-square w-full items-center justify-center transition-all ${run === "running" ? "mt-6 max-w-[300px]" : "mt-2 max-w-[210px]"}`} >
        <div
          aria-hidden="true"
          className="breath-ring absolute inset-0 rounded-full bg-leaf-soft"
          style={{
            transform: `scale(${big ? 1 : 0.62})`,
            transitionDuration: run === "running" && at.phase !== "hold" ? `${phaseLen}s` : "0.6s",
          }}
        />
        <div aria-hidden="true" className="absolute inset-[19%] rounded-full border-2 border-dashed border-leaf/40" />
        <Kili size={run === "running" ? 130 : 100} mode="still" wear={state.wearing as Wear} className="relative" />
      </div>

      <div className={`text-center ${run === "running" ? "mt-6 min-h-24" : "mt-3"}`} aria-live="polite">
        {run === "ready" ? <p className="text-lg text-ink">{t.breatheReady}</p> : null}
        {run === "running" ? (
          <>
            <p className="text-2xl font-bold text-ink">{words[at.phase]}</p>
            <p className="mt-1 text-4xl font-bold tabular-nums text-leaf" aria-hidden="true">{at.left}</p>
            <p className="mt-1 text-sm text-ink-2">{t.cyclesLeft(roundsLeft)}</p>
          </>
        ) : null}
        {run === "done" ? <p className="pop-in text-xl font-bold text-ink">{t.breatheDone(kiliName)}</p> : null}
      </div>

      {run !== "running" ? (
        <div className="mt-2 grid gap-4">
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.breatheTitle}>
            {PATTERNS.map((p) => (
              <button
                key={p.key}
                type="button"
                role="radio"
                aria-checked={pattern.key === p.key}
                onClick={() => (patternOpen(state, p.key) ? setPattern(p) : router.push(UNLOCK_HREF))}
                className={`flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 px-1 leading-tight ${pattern.key === p.key ? "border-leaf bg-leaf-soft text-ink" : "border-line bg-surface text-ink-2"}`}
              >
                <span className="text-[0.95rem] font-semibold">{t.patterns[p.key as keyof typeof t.patterns]}</span>
                {patternOpen(state, p.key) ? <span className="text-xs tabular-nums text-ink-2">{p.in}-{p.hold}-{p.out}</span> : <LockTag label={t.locked} />}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.timerLabel}>
            {MINUTES.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={minutes === m}
                onClick={() => setMinutes(m)}
                className={`min-h-12 rounded-2xl border-2 text-base font-medium ${minutes === m ? "border-leaf bg-leaf-soft text-ink" : "border-line bg-surface text-ink-2"}`}
              >
                {t.minutes(m)}
              </button>
            ))}
          </div>
          <label className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-surface px-4">
            <span className="text-base text-ink">{t.voiceLabel}</span>
            <input
              type="checkbox"
              className="h-6 w-6 accent-[var(--leaf)]"
              checked={state.voiceOn}
              onChange={(e) => setState({ voiceOn: e.target.checked })}
            />
          </label>
          {state.voiceOn && !hasVoice ? <p className="-mt-2 text-sm text-ink-2">{t.noVoice}</p> : null}
          <PrimaryButton onClick={begin}>{run === "done" ? t.again : t.begin}</PrimaryButton>
        </div>
      ) : (
        <GhostButton className="mx-auto mt-4" onClick={() => { setRun("ready"); stopSpeaking(); }}>
          {t.stop}
        </GhostButton>
      )}
    </main>
  );
}
