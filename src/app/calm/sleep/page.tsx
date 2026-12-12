"use client";

import { useEffect, useRef, useState } from "react";
import { logCalm, todayKey } from "@/lib/store";
import { useT } from "@/lib/useT";
import { mmss } from "@/lib/calm";
import { SOUNDS, playSound, type Player, type SoundKey } from "@/lib/sounds";
import { CalmHeader } from "@/components/CalmHeader";
import { useRouter } from "next/navigation";
import { soundOpen } from "@/lib/premium";
import { LockTag, UNLOCK_HREF } from "@/components/Lock";

const TIMERS = [15, 30, 60];
const clock = () => Date.now();

export default function Sleep() {
  const { t, state } = useT();
  const router = useRouter();
  const [playing, setPlaying] = useState<SoundKey | null>(null);
  const [mins, setMins] = useState(30);
  const [volume, setVolume] = useState(0.7);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const player = useRef<Player | null>(null);
  const logged = useRef(false);

  const stopAll = () => {
    player.current?.stop(3);
    player.current = null;
    setPlaying(null);
    setEndsAt(null);
  };

  useEffect(() => {
    if (!endsAt) return;
    const id = window.setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= endsAt) stopAll();
    }, 1000);
    return () => window.clearInterval(id);
  }, [endsAt]);

  useEffect(() => () => player.current?.stop(0.3), []);

  if (!state) return <main className="min-h-dvh" />;

  const toggle = (k: SoundKey) => {
    if (playing === k) return stopAll();
    player.current?.stop(1);
    player.current = playSound(k, volume);
    setPlaying(k);
    setEndsAt(clock() + mins * 60_000);
    setNow(clock());
    if (!logged.current) {
      logged.current = true;
      logCalm(todayKey(state));
    }
  };

  const pickTimer = (m: number) => {
    setMins(m);
    if (playing) setEndsAt(clock() + m * 60_000);
  };

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-8 pt-[max(1rem,env(safe-area-inset-top))]">
      <CalmHeader title={t.sleepTitle} back={t.back2} />
      <p className="mt-1 text-ink-2">{t.sleepBody}</p>

      <ul className="mt-5 grid grid-cols-2 gap-3">
        {SOUNDS.map((k) => {
          const on = playing === k;
          const open = soundOpen(state, k);
          return (
            <li key={k}>
              <button
                type="button"
                aria-pressed={open ? on : undefined}
                aria-label={open ? undefined : `${t.sounds[k]}: ${t.unlockHint}`}
                onClick={() => (open ? toggle(k) : router.push(UNLOCK_HREF))}
                className={`flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-card border-2 transition active:scale-[0.98] ${
                  on ? "border-leaf bg-leaf-soft" : "border-line bg-surface"
                }`}
              >
                <span className={`text-4xl ${on ? "kili-bob" : ""}`} aria-hidden="true">{t.soundEmoji[k]}</span>
                <span className="text-base font-bold text-ink">{t.sounds[k]}</span>
                {open ? <span className="text-xs font-medium text-ink-2" aria-hidden="true">{on ? "❚❚" : "▶"}</span> : <LockTag label={t.locked} />}
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mb-2 mt-6 text-sm font-medium text-ink-2">{t.timerLabel}</p>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.timerLabel}>
        {TIMERS.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mins === m}
            onClick={() => pickTimer(m)}
            className={`min-h-12 rounded-2xl border-2 text-base font-medium ${mins === m ? "border-leaf bg-leaf-soft text-ink" : "border-line bg-surface text-ink-2"}`}
          >
            {t.minutes(m)}
          </button>
        ))}
      </div>

      <label className="mt-5 block">
        <span className="mb-2 block text-sm font-medium text-ink-2">{t.volume}</span>
        <input
          type="range"
          min={0.1}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => {
            const v = Number(e.target.value);
            setVolume(v);
            player.current?.setVolume(v);
          }}
          className="h-11 w-full accent-[var(--leaf)]"
        />
      </label>

      {playing && endsAt ? (
        <p className="mt-4 text-center text-ink-2" aria-live="polite">{t.stopsIn(mmss(endsAt - now))}</p>
      ) : null}
    </main>
  );
}
