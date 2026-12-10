"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { resetState } from "@/lib/store";
import { useT } from "@/lib/useT";
import { templateByKey } from "@/lib/goals";
import { Kili } from "@/components/Kili";
import { KolamBackdrop } from "@/components/Kolam";
import { GrainBowl } from "@/components/GrainBowl";

export default function Today() {
  const { t, lang, state } = useT();
  const router = useRouter();

  useEffect(() => {
    if (state && !state.onboardedAt) router.replace("/onboarding");
  }, [state, router]);

  if (!state?.onboardedAt) return <main className="min-h-dvh" />;
  const kiliName = state.kiliName || t.kiliDefault;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      {/* courtyard */}
      <section className="relative overflow-hidden rounded-b-[36px] bg-surface-2 px-5 pb-6 pt-[max(1rem,env(safe-area-inset-top))] text-turmeric/25 dark:text-turmeric/10">
        <KolamBackdrop id="kolam-today" />
        <div className="relative flex items-center justify-between">
          <h1 className="text-2xl font-bold text-ink">{t.today}</h1>
          <Link
            href="/signin"
            aria-label={t.saveProgress}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-ink-2 shadow-sm"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" fill="none" />
              <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
            </svg>
          </Link>
        </div>
        <div className="relative mt-2 flex flex-col items-center">
          <Kili size={150} title={kiliName} />
          <p className="mt-1 text-lg font-semibold text-ink">{kiliName}</p>
        </div>
        <div className="relative mt-4 flex justify-center">
          <div className="rounded-card bg-surface px-4 py-2 shadow-sm">
            <GrainBowl grains={state.grains} size={state.bowlSize} label={t.bowl} />
          </div>
        </div>
      </section>

      <section className="px-5 pt-6">
        <ul className="grid gap-2.5">
          {state.goals.map((k) => {
            const g = templateByKey(k);
            if (!g) return null;
            return (
              <li
                key={k}
                className="flex min-h-16 items-center gap-3 rounded-card border-2 border-line bg-surface px-4"
              >
                <span className="text-2xl" aria-hidden="true">{g.emoji}</span>
                <span className="flex-1 text-[1.02rem] font-medium text-ink">{lang === "ta" ? g.ta : g.en}</span>
                <span className="h-8 w-8 rounded-full border-2 border-line" aria-hidden="true" />
              </li>
            );
          })}
        </ul>
        <p className="mt-6 rounded-card bg-leaf-soft px-4 py-3 text-center text-sm text-ink-2">{t.preview}</p>
        <button
          type="button"
          onClick={() => {
            resetState();
            router.replace("/onboarding");
          }}
          className="mx-auto mt-3 block min-h-12 px-4 text-sm text-ink-2 underline underline-offset-4"
        >
          {lang === "ta" ? "மீண்டும் தொடங்கு (சோதனைக்கு)" : "Restart onboarding (for testing)"}
        </button>
      </section>
    </main>
  );
}
