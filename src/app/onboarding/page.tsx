"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DEFAULT_STATE, setState, type Role } from "@/lib/store";
import { useT } from "@/lib/useT";
import { orderedTemplates, ROLE_SUGGESTIONS, MAX_GOALS } from "@/lib/goals";
import { Kili } from "@/components/Kili";
import { Egg } from "@/components/Egg";
import { clip, play } from "@/lib/sfx";
import type { Player } from "@/lib/sounds";
import { KolamBackdrop } from "@/components/Kolam";
import { Check, Chip, GhostButton, PrimaryButton, TextField } from "@/components/ui";

const STEPS = ["lang", "role", "hatch", "goals", "remind", "ready"] as const;
type Step = (typeof STEPS)[number];

const ROLE_ICONS: Record<Role, string> = { student: "🎓", working: "💼", business: "🏪", home: "🏡" };

function buzz(ms = 15) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* not supported */
  }
}

export default function Onboarding() {
  const { t, lang, state: saved } = useT();
  // Before the phone's saved data is read (and in the first HTML), show the welcome screen right away.
  const state = saved ?? DEFAULT_STATE;
  const router = useRouter();
  const [step, setStep] = useState<Step>("lang");
  const heading = useRef<HTMLHeadingElement>(null);

  // Move screen-reader focus to the new heading on every step.
  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  const idx = STEPS.indexOf(step);
  // The veena theme plays softly through onboarding; it starts on the first tap
  // (phones block sound before a touch) and fades out when onboarding ends.
  const theme = useRef<Player | null>(null);
  useEffect(() => () => theme.current?.stop(1.2), []);
  const go = (s: Step) => {
    buzz();
    if (!theme.current) theme.current = clip("veenai", { volume: 0.3, loop: true, fadeIn: 2 });
    // quieter while the egg hatches, so the egg's own sound comes through
    theme.current.setVolume(s === "hatch" ? 0.1 : 0.3);
    setStep(s);
  };
  const progressSteps = STEPS.length - 2; // role..remind
  const showProgress = idx >= 1 && idx <= 4;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
      {/* top bar */}
      <div className="flex h-12 items-center gap-3">
        {idx > 0 && step !== "ready" ? (
          <button
            type="button"
            onClick={() => go(STEPS[idx - 1])}
            className="-ml-2 flex h-12 w-12 items-center justify-center rounded-full text-ink-2 active:bg-surface-2"
            aria-label={t.back}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ) : (
          <span className="w-12" />
        )}
        {showProgress ? (
          <div
            className="flex flex-1 gap-1.5"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={progressSteps}
            aria-valuenow={idx}
            aria-label={t.step(idx, progressSteps)}
          >
            {Array.from({ length: progressSteps }, (_, i) => (
              <span
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < idx ? "bg-leaf" : "bg-line"}`}
              />
            ))}
          </div>
        ) : (
          <span className="flex-1" />
        )}
        <span className="w-12" />
      </div>

      <div key={step} className={`${step === "lang" ? "" : "fade-up "}flex flex-1 flex-col`}>
        {step === "lang" && <LangStep t={t} lang={lang} headingRef={heading} onNext={() => go("role")} />}
        {step === "role" && <RoleStep t={t} state={state} headingRef={heading} onNext={() => go("hatch")} />}
        {step === "hatch" && <HatchStep t={t} state={state} headingRef={heading} onNext={() => go("goals")} />}
        {step === "goals" && <GoalsStep t={t} lang={lang} state={state} headingRef={heading} onNext={() => go("remind")} />}
        {step === "remind" && <RemindStep t={t} state={state} headingRef={heading} onNext={() => go("ready")} />}
        {step === "ready" && (
          <ReadyStep
            t={t}
            kiliName={state.kiliName || t.kiliDefault}
            headingRef={heading}
            onStart={() => {
              buzz(30);
              setState({ onboardedAt: new Date().toISOString() });
              router.replace("/today");
            }}
          />
        )}
      </div>
    </main>
  );
}

type T = ReturnType<typeof useT>["t"];
type S = NonNullable<ReturnType<typeof useT>["state"]>;
type HRef = React.RefObject<HTMLHeadingElement | null>;

function Heading({ headingRef, title, body }: { headingRef: HRef; title: string; body?: string }) {
  return (
    <header className="mt-4 mb-6">
      <h1 ref={headingRef} tabIndex={-1} className="text-[1.75rem] font-bold tracking-tight text-ink outline-none">
        {title}
      </h1>
      {body ? <p className="mt-2 text-[1.05rem] text-ink-2">{body}</p> : null}
    </header>
  );
}

function Footer({ children }: { children: React.ReactNode }) {
  return <div className="sticky bottom-0 mt-auto bg-gradient-to-t from-bg via-bg to-transparent pt-6">{children}</div>;
}

/* 1. Language ------------------------------------------------------------ */
function LangStep({ t, lang, headingRef, onNext }: { t: T; lang: "ta" | "en"; headingRef: HRef; onNext: () => void }) {
  return (
    <>
      <div className="relative mt-6 flex justify-center py-4 text-ink/[0.06]">
        <KolamBackdrop id="kolam-lang" className="rounded-sheet [mask-image:radial-gradient(circle,black_30%,transparent_70%)]" />
        <div className="egg-breathe relative">
          <Egg size={150} />
        </div>
      </div>
      <Heading headingRef={headingRef} title={t.langTitle} body={t.langBody} />
      <div className="grid gap-3" role="radiogroup" aria-label={t.langBody}>
        {(["ta", "en"] as const).map((l) => (
          <Chip
            key={l}
            selected={lang === l}
            role="radio"
            aria-checked={lang === l}
            aria-pressed={undefined}
            lang={l}
            onClick={() => setState({ lang: l })}
            className="text-xl"
          >
            <span className="font-semibold">{l === "ta" ? t.langTa : t.langEn}</span>
            <Check on={lang === l} />
          </Chip>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-ink-2">{t.tagline}</p>
      <Footer>
        <PrimaryButton onClick={onNext}>{t.next}</PrimaryButton>
      </Footer>
    </>
  );
}

/* 2. Role + name --------------------------------------------------------- */
function RoleStep({ t, state, headingRef, onNext }: { t: T; state: S; headingRef: HRef; onNext: () => void }) {
  const roles: Role[] = ["student", "working", "business", "home"];
  return (
    <>
      <Heading headingRef={headingRef} title={t.roleTitle} body={t.roleBody} />
      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={t.roleTitle}>
        {roles.map((r) => (
          <Chip
            key={r}
            selected={state.role === r}
            role="radio"
            aria-checked={state.role === r}
            aria-pressed={undefined}
            onClick={() => {
              // Changing role refreshes the suggested goals.
              setState({ role: r, goals: ROLE_SUGGESTIONS[r] });
            }}
            className="min-h-24 flex-col items-start justify-center gap-1 py-3"
          >
            <span className="text-2xl" aria-hidden="true">{ROLE_ICONS[r]}</span>
            <span className="text-[1.02rem] leading-snug">{t.roles[r]}</span>
          </Chip>
        ))}
      </div>
      <div className="mt-6">
        <TextField
          id="your-name"
          label={t.nameLabel}
          placeholder={t.namePlaceholder}
          autoComplete="given-name"
          maxLength={40}
          value={state.name}
          onChange={(e) => setState({ name: e.target.value })}
        />
      </div>
      <Footer>
        <PrimaryButton disabled={!state.role} onClick={onNext}>
          {t.next}
        </PrimaryButton>
      </Footer>
    </>
  );
}

/* 3. Hatch + name Kili --------------------------------------------------- */
const SPARKS = [
  [-70, -50], [70, -60], [-90, 10], [90, 0], [-50, 60], [55, 55], [0, -90], [-20, 80],
];
const FEATHERS: [number, number, number, string][] = [
  [-60, 30, 0, "var(--kili-body)"], [50, -20, 200, "var(--kili-mid)"], [-20, 60, 380, "var(--kili-belly)"],
  [70, 40, 520, "var(--kili-body)"], [-80, -40, 300, "var(--kili-mid)"], [20, -60, 650, "var(--kili-body)"],
];
const TAPS_TO_HATCH = 3;

function HatchStep({ t, state, headingRef, onNext }: { t: T; state: S; headingRef: HRef; onNext: () => void }) {
  const [cracks, setCracks] = useState(state.hatched ? TAPS_TO_HATCH : 0);
  const [phase, setPhase] = useState<"egg" | "split" | "hatched">(state.hatched ? "hatched" : "egg");
  const [jolt, setJolt] = useState(0);
  const [shellGone, setShellGone] = useState(state.hatched);

  const tap = () => {
    if (phase !== "egg") return;
    const n = cracks + 1;
    setCracks(n);
    setJolt((j) => j + 1);
    play("crack");
    buzz(20 + n * 10);
    if (n < TAPS_TO_HATCH) return;
    setTimeout(() => {
      setPhase("split");
      play("shatter");
      clip("muttai", { volume: 0.75, maxSec: 4, fadeOut: 1.2 });
      buzz(60);
    }, 450);
    setTimeout(() => {
      setPhase("hatched");
      setState({ hatched: true });
      play("chirp2");
      setTimeout(() => play("sparkle"), 250);
    }, 750);
    setTimeout(() => setShellGone(true), 2400);
  };

  const hatched = phase === "hatched";
  const showShell = phase === "split" || (hatched && !shellGone);

  return (
    <>
      <Heading
        headingRef={headingRef}
        title={hatched ? t.hatchedTitle : t.eggTitle}
        body={hatched ? t.hatchedBody : t.eggBody}
      />
      <div className="relative flex min-h-64 items-center justify-center" aria-live="polite">
        <div className="absolute inset-x-0 top-1/2 h-40 -translate-y-1/2 rounded-full bg-turmeric-soft blur-2xl" aria-hidden="true" />
        {phase !== "egg" ? (
          <span
            aria-hidden="true"
            className="light-burst pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 rounded-full"
            style={{ background: "radial-gradient(circle, #fff8d6 0%, rgba(255,214,102,.55) 40%, transparent 70%)" }}
          />
        ) : null}
        {hatched ? (
          <div className="relative">
            {SPARKS.map(([dx, dy], i) => (
              <span
                key={i}
                aria-hidden="true"
                className="sparkle absolute left-1/2 top-1/2 h-2.5 w-2.5 rounded-full"
                style={{
                  background: i % 3 === 0 ? "var(--kumkum)" : i % 2 ? "var(--turmeric)" : "var(--kili-body)",
                  ["--dx" as string]: `${dx}px`,
                  ["--dy" as string]: `${dy}px`,
                  animationDelay: `${i * 30}ms`,
                }}
              />
            ))}
            {!shellGone
              ? FEATHERS.map(([x, fx, delay, color], i) => (
                  <span
                    key={`f${i}`}
                    aria-hidden="true"
                    className="feather absolute top-6 h-4 w-2 rounded-[60%_60%_60%_60%/90%_90%_30%_30%]"
                    style={{ left: `calc(50% + ${x}px)`, background: color, animationDelay: `${delay}ms`, ["--fx" as string]: `${fx}px`, ["--fr" as string]: `${i % 2 ? 220 : -200}deg` }}
                  />
                ))
              : null}
            <div className="chick-rise">
              <Kili size={190} action={shellGone ? "idle" : "hop"} title={state.kiliName || t.kiliDefault} />
            </div>
          </div>
        ) : null}
        {showShell ? (
          <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <Egg size={180} split />
          </div>
        ) : null}
        {phase === "egg" ? (
          <button
            type="button"
            onClick={tap}
            aria-label={`${t.eggTitle}. ${t.eggTap}`}
            className="relative rounded-full"
          >
            <span key={jolt} className={`block ${jolt ? "egg-jolt" : "egg-breathe"}`}>
              <Egg size={180} crack={cracks} />
            </span>
          </button>
        ) : null}
      </div>
      {!hatched ? (
        <div className="mt-2 flex flex-col items-center gap-2">
          <p className="text-center text-base font-medium text-leaf">{t.eggTap} 👆</p>
          <div className="flex gap-2" aria-hidden="true">
            {Array.from({ length: TAPS_TO_HATCH }, (_, i) => (
              <span key={i} className={`h-2.5 w-2.5 rounded-full transition ${i < cracks ? "scale-125 bg-turmeric" : "bg-line"}`} />
            ))}
          </div>
        </div>
      ) : (
        <div className="fade-up mt-4">
          <TextField
            id="kili-name"
            label={t.kiliNameLabel}
            placeholder={t.kiliDefault}
            maxLength={24}
            value={state.kiliName}
            onChange={(e) => setState({ kiliName: e.target.value })}
          />
        </div>
      )}
      <Footer>
        <PrimaryButton disabled={!hatched} onClick={onNext}>
          {t.next}
        </PrimaryButton>
      </Footer>
    </>
  );
}

/* 4. Goals --------------------------------------------------------------- */
function GoalsStep({
  t, lang, state, headingRef, onNext,
}: { t: T; lang: "ta" | "en"; state: S; headingRef: HRef; onNext: () => void }) {
  const [more, setMore] = useState(false);
  const all = orderedTemplates(state.role);
  const visible = more ? all : all.slice(0, 6);
  const picked = state.goals;

  const toggle = (key: string) => {
    buzz(10);
    if (picked.includes(key)) setState({ goals: picked.filter((k) => k !== key) });
    else if (picked.length < MAX_GOALS) setState({ goals: [...picked, key] });
  };

  return (
    <>
      <Heading headingRef={headingRef} title={t.goalsTitle} body={t.goalsBody} />
      <p className="-mt-3 mb-3 text-sm font-medium text-ink-2" aria-live="polite">
        {t.goalsPicked(picked.length)}
      </p>
      <ul className="grid gap-2.5">
        {visible.map((g) => {
          const on = picked.includes(g.key);
          return (
            <li key={g.key}>
              <Chip
                selected={on}
                onClick={() => toggle(g.key)}
                disabled={!on && picked.length >= MAX_GOALS}
                className="w-full disabled:opacity-50"
              >
                <span className="text-2xl" aria-hidden="true">{g.emoji}</span>
                <span className="text-[1.02rem] leading-snug">{lang === "ta" ? g.ta : g.en}</span>
                <Check on={on} />
              </Chip>
            </li>
          );
        })}
      </ul>
      <GhostButton type="button" onClick={() => setMore(!more)} className="mx-auto mt-2" aria-expanded={more}>
        {more ? t.goalsLess : t.goalsMore}
      </GhostButton>
      <Footer>
        <PrimaryButton disabled={picked.length === 0} onClick={onNext}>
          {t.next}
        </PrimaryButton>
      </Footer>
    </>
  );
}

/* 5. Reminders ----------------------------------------------------------- */
function RemindStep({ t, state, headingRef, onNext }: { t: T; state: S; headingRef: HRef; onNext: () => void }) {
  const on = state.remindersOn;
  const rows = [
    { id: "morning", icon: "🌅", label: t.morning, hint: t.morningHint, value: state.morning, key: "morning" as const },
    { id: "evening", icon: "🌙", label: t.night, hint: t.nightHint, value: state.evening, key: "evening" as const },
  ];
  return (
    <>
      <div className="mt-2 flex justify-center">
        <Kili size={96} title="" />
      </div>
      <Heading headingRef={headingRef} title={t.remindTitle} body={t.remindBody} />
      <div className={`grid gap-3 transition-opacity ${on ? "" : "pointer-events-none opacity-40"}`}>
        {rows.map((r) => (
          <label
            key={r.id}
            htmlFor={`time-${r.id}`}
            className="flex min-h-20 flex-wrap items-center gap-x-3 gap-y-2 rounded-card border-2 border-line bg-surface px-3.5 py-3"
          >
            <span className="text-2xl" aria-hidden="true">{r.icon}</span>
            <span className="min-w-[8rem] flex-1">
              <span className="block text-[1.05rem] font-semibold text-ink">{r.label}</span>
              <span className="block text-sm text-ink-2">{r.hint}</span>
            </span>
            <input
              id={`time-${r.id}`}
              type="time"
              value={r.value}
              disabled={!on}
              onChange={(e) => setState({ [r.key]: e.target.value })}
              className="ml-auto min-h-12 w-[8.75rem] shrink-0 rounded-xl bg-surface-2 px-2 text-base font-semibold tabular-nums text-ink"
            />
          </label>
        ))}
      </div>
      <label className="mt-4 flex min-h-14 cursor-pointer items-center gap-3 rounded-card px-1 text-base text-ink-2">
        <input
          type="checkbox"
          checked={!on}
          onChange={(e) => setState({ remindersOn: !e.target.checked })}
          className="h-6 w-6 accent-[var(--leaf)]"
        />
        {t.remindOff}
      </label>
      <Footer>
        <PrimaryButton onClick={onNext}>{t.finish}</PrimaryButton>
      </Footer>
    </>
  );
}

/* 6. Ready --------------------------------------------------------------- */
function ReadyStep({ t, kiliName, headingRef, onStart }: { t: T; kiliName: string; headingRef: HRef; onStart: () => void }) {
  return (
    <>
      <div className="relative mt-4 overflow-hidden rounded-sheet bg-surface-2 py-8 text-turmeric/25 dark:text-turmeric/10">
        <KolamBackdrop id="kolam-ready" />
        <div className="relative flex justify-center">
          <Kili size={170} mode="happy" title={kiliName} />
        </div>
      </div>
      <Heading headingRef={headingRef} title={t.readyTitle(kiliName)} body={t.readyBody} />
      <Footer>
        <PrimaryButton onClick={onStart}>{t.start}</PrimaryButton>
        <Link
          href="/signin"
          className="mt-2 flex min-h-12 items-center justify-center text-base font-medium text-leaf underline-offset-4 hover:underline"
        >
          {t.saveProgress}
        </Link>
      </Footer>
    </>
  );
}
