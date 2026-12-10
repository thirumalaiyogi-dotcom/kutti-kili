"use client";

import { useState } from "react";
import Link from "next/link";
import { logCalm, todayKey } from "@/lib/store";
import { useT } from "@/lib/useT";
import { chime } from "@/lib/sounds";
import { Kili, type Wear } from "@/components/Kili";
import { CalmHeader } from "@/components/CalmHeader";
import { PrimaryButton } from "@/components/ui";

export default function Ground() {
  const { t, state } = useT();
  const [step, setStep] = useState(-1);
  const [ticks, setTicks] = useState(0);
  if (!state) return <main className="min-h-dvh" />;
  const steps = t.groundSteps;
  const done = step >= steps.length;
  const cur = steps[step];

  const next = () => {
    const n = step + 1;
    setStep(n);
    setTicks(0);
    if (n >= steps.length) {
      chime();
      logCalm(todayKey(state));
    }
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-8 pt-[max(1rem,env(safe-area-inset-top))]">
      <CalmHeader title={t.groundTitle} back={t.back2} />
      <div className="mt-3 flex justify-center">
        <Kili size={110} mode={done ? "happy" : "idle"} wear={state.wearing as Wear} />
      </div>

      {step < 0 ? (
        <>
          <p className="mt-4 text-lg text-ink">{t.groundIntro}</p>
          <PrimaryButton className="mt-6" onClick={next}>{t.begin}</PrimaryButton>
        </>
      ) : null}

      {cur ? (
        <section key={step} className="fade-up mt-4" aria-live="polite">
          <div className="flex gap-1.5" aria-hidden="true">
            {steps.map((s, i) => (
              <span key={s.n} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-leaf" : "bg-line"}`} />
            ))}
          </div>
          <p className="mt-5 text-[1.5rem] font-bold leading-snug text-ink">{cur.say}</p>
          <p className="mt-1 text-ink-2">{cur.hint}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {Array.from({ length: cur.n }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={i < ticks}
                aria-label={`${i + 1}`}
                onClick={() => setTicks(i < ticks ? i : i + 1)}
                className={`flex h-12 w-12 items-center justify-center rounded-full border-2 text-xl font-bold transition ${
                  i < ticks ? "tick-pop border-leaf bg-leaf text-leaf-ink" : "border-line bg-surface text-ink-2"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <PrimaryButton className="mt-7" onClick={next}>{t.groundNext}</PrimaryButton>
        </section>
      ) : null}

      {done ? (
        <section className="pop-in mt-4 text-center">
          <p className="text-xl font-bold leading-snug text-ink">{t.groundDone}</p>
          <div className="mt-6 grid gap-2">
            <Link href="/calm/breathe" className="flex min-h-14 items-center justify-center rounded-full bg-leaf px-6 text-lg font-semibold text-leaf-ink">
              {t.lowMoodBreathe}
            </Link>
            <Link href="/calm" className="flex min-h-12 items-center justify-center rounded-full text-base font-medium text-ink-2">
              {t.calmShortcut}
            </Link>
          </div>
        </section>
      ) : null}
    </main>
  );
}
