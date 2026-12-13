"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { setState, todayKey, updateState, type LocalState } from "@/lib/store";
import { useT } from "@/lib/useT";
import { templateByKey } from "@/lib/goals";
import { addDays } from "@/lib/dates";
import { placeByKey } from "@/lib/places";
import {
  daysAway, finishJourney, isDone, saveCheckIn, saveThanks, settleJourney, stageFor, toggleGoal,
} from "@/lib/loop";
import { Kili } from "@/components/Kili";
import { LiveKili } from "@/components/LiveKili";
import { clip, play } from "@/lib/sfx";
import { VillageScene } from "@/components/VillageScene";
import { skyPhase } from "@/lib/sky";
import { GrainBowl } from "@/components/GrainBowl";
import { PlaceScene } from "@/components/Postcard";
import { PrimaryButton } from "@/components/ui";
import { AddSheet, CheckInSheet, ThanksSheet } from "./sheets";
import { activeFestival, festivalGoalId, FESTIVALS } from "@/lib/festivals";
import { kuralFor } from "@/lib/kural";
import { KuralCard } from "@/components/KuralCard";
import { BottomNav } from "@/components/BottomNav";
import { lineFor } from "@/lib/reminders";
import { speak } from "@/lib/sounds";
import { CourtyardItems, FestivalDecor } from "@/components/Courtyard";
import type { Wear } from "@/components/Kili";

type Row = { id: string; emoji: string; title: string; time: string | null; custom: boolean };

// Clock and dice live outside the component so the purity lint knows they only run in handlers.
const clock = () => Date.now();
const pick = (n: number) => Math.floor(Math.random() * n);

const STAGE_SCALE = { chick: 0.78, young: 0.88, grown: 1, wise: 1.05 } as const;

function buzz(ms = 15) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* not supported */
  }
}

function fmtTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export default function Today() {
  const { t, lang, state } = useT();
  const router = useRouter();
  const [sheet, setSheet] = useState<"checkin" | "thanks" | "add" | null>(null);
  const [line, setLine] = useState<string | null>(null);
  const [flying, setFlying] = useState(false);
  const [bowlKey, setBowlKey] = useState(0);
  const [cheer, setCheer] = useState(0);
  const [seeds, setSeeds] = useState<{ id: number; x: number; y: number; gx: number; gy: number }[]>([]);
  const bowlRef = useRef<HTMLDivElement>(null);
  const [answer, setAnswer] = useState("");
  const lineTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hour, setHour] = useState(9);

  useEffect(() => {
    if (state && !state.onboardedAt) router.replace("/onboarding");
  }, [state, router]);

  // A soft village-morning bed under the courtyard (not at night). Phones only allow sound
  // after a touch, so it starts on the first tap and fades out when the screen closes.
  const ambienceOn = !!state?.onboardedAt && (state?.sfxOn ?? true) && skyPhase(hour) !== "night";
  useEffect(() => {
    if (!ambienceOn) return;
    let player: ReturnType<typeof clip> | null = null;
    const start = () => {
      if (!player) player = clip("mutram", { volume: 0.16, loop: true, fadeIn: 3 });
    };
    window.addEventListener("pointerdown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      player?.stop(0.8);
    };
  }, [ambienceOn]);

  const today = state ? todayKey(state) : "";

  // A new day starts with a fresh line from Kili.
  useEffect(() => {
    const id = setTimeout(() => setLine(null), 0);
    return () => clearTimeout(id);
  }, [today]);

  // A journey from an earlier day comes home when the app opens.
  useEffect(() => {
    if (state?.onboardedAt && state.journey?.status === "flying") updateState((s) => settleJourney(s, todayKey(s)));
  }, [state?.onboardedAt, state?.journey?.status, today]);  

  // Opened from one of Kili's reminders: Kili says the line (out loud if the voice is on) and opens the right sheet.
  const fromReminder = useRef(false);
  useEffect(() => {
    if (!state?.onboardedAt || !today || fromReminder.current) return;
    const q = new URLSearchParams(window.location.search);
    if (q.get("from") !== "reminder") return;
    fromReminder.current = true;
    const slot = q.get("slot") === "evening" ? "evening" : "morning";
    const { body } = lineFor(state, slot, today);
    window.history.replaceState(null, "", "/today");
    const id = setTimeout(() => {
      setLine(body);
      if (state.voiceOn) speak(body, state.lang);
      if (slot === "morning" && !state.checkins[today]) setSheet("checkin");
      if (slot === "evening" && !state.thanks[today]) setSheet("thanks");
    }, 0);
    return () => clearTimeout(id);
  }, [state, today]);

  useEffect(() => {
    // Read the clock only on the client.
    const id = setTimeout(() => setHour(new Date().getHours()), 0);
    return () => clearTimeout(id);
  }, []);

  const rows = useMemo<Row[]>(() => {
    if (!state) return [];
    const tpl = state.goals
      .map((k) => templateByKey(k))
      .filter((g) => !!g)
      .map((g) => ({ id: `tpl:${g.key}`, emoji: g.emoji, title: lang === "ta" ? g.ta : g.en, time: null, custom: false }));
    const custom = state.tasks
      .filter((x) => x.date === null || x.date === today)
      .map((x) => ({ id: `task:${x.id}`, emoji: x.emoji, title: x.title, time: x.time, custom: true }));
    const f = state.festivalPreview ? FESTIVALS.find((x) => x.key === state.festivalPreview) : activeFestival(today);
    const fest = f
      ? [{ id: festivalGoalId(f), emoji: f.goal.emoji, title: lang === "ta" ? f.goal.ta : f.goal.en, time: null, custom: false }]
      : [];
    return [...fest, ...[...tpl, ...custom].sort((a, b) => (a.time ?? "99").localeCompare(b.time ?? "99"))];
  }, [state, lang, today]);

  if (!state?.onboardedAt)
    return (
      <main className="grid min-h-dvh place-items-center" aria-busy="true">
        <Kili size={120} title={t.kiliDefault} />
      </main>
    );

  const kiliName = state.kiliName || t.kiliDefault;
  const festival = state.festivalPreview ? FESTIVALS.find((x) => x.key === state.festivalPreview) ?? null : activeFestival(today);
  const festivalName = festival ? (lang === "ta" ? festival.ta : festival.en) : "";
  const kural = kuralFor(today);
  const stage = stageFor(state.daysShownUp);
  const journeyPlace = state.journey ? placeByKey(state.journey.placeKey) : undefined;
  const placeName = journeyPlace ? (lang === "ta" ? journeyPlace.ta : journeyPlace.en) : "";
  const away = state.journey?.status === "flying";
  const returned = state.journey?.status === "returned";
  const doneCount = rows.filter((r) => isDone(state, r.id, today)).length;
  const allDone = rows.length > 0 && doneCount === rows.length;
  const gone = daysAway(state, today);
  const checkin = state.checkins[today];
  const thanks = state.thanks[today];
  const upcoming = state.tasks
    .filter((x) => x.date && x.date > today && x.date <= addDays(today, 7))
    .sort((a, b) => (a.date! + (a.time ?? "")).localeCompare(b.date! + (b.time ?? "")));

  const say = (text: string, ms = 3200) => {
    setLine(text);
    if (lineTimer.current) clearTimeout(lineTimer.current);
    lineTimer.current = setTimeout(() => setLine(null), ms);
  };

  const shownLine =
    line ??
    (returned
      ? t.lineBack
      : away
      ? t.lineFlying(placeName)
      : festival && !allDone
        ? t.festivalNow(festivalName)
      : gone !== null && gone >= 2
        ? t.lineWelcomeBack
        : allDone
          ? t.lineAllDone
          : t.lineDefault);

  const afterGrain = (before: LocalState, after: LocalState) => {
    if (after.grains !== before.grains || after.journey !== before.journey) setBowlKey((k) => k + 1);
    if (!before.journey && after.journey) {
      const p = placeByKey(after.journey.placeKey)!;
      setFlying(true);
      buzz(60);
      say(t.lineLeft(lang === "ta" ? p.ta : p.en), 4000);
      setTimeout(() => setFlying(false), 1300);
      return true;
    }
    return false;
  };

  /** A grain flies from where you tapped into Kili's bowl. */
  const flyGrain = (from: { x: number; y: number }) => {
    const b = bowlRef.current?.getBoundingClientRect();
    if (!b) return;
    const id = clock();
    const gx = b.left + 28 - from.x;
    const gy = b.top + 18 - from.y;
    setSeeds((list) => [...list.slice(-5), { id, x: from.x, y: from.y, gx, gy }]);
    setTimeout(() => {
      play("grain");
      setSeeds((list) => list.filter((g) => g.id !== id));
    }, 700);
  };

  const tick = (id: string, at?: { x: number; y: number }) => {
    const wasDone = isDone(state, id, today);
    const r = toggleGoal(state, id, today);
    setState(r.state);
    if (wasDone) return;
    buzz(20);
    if (at) flyGrain(at);
    setCheer((c) => c + 1);
    if (!afterGrain(state, r.state)) {
      const remaining = rows.filter((x) => x.id !== id && !isDone(state, x.id, today)).length;
      say(remaining === 0 ? t.lineAllDone : t.lineCheers[(doneCount + state.daysShownUp) % t.lineCheers.length]);
    }
  };

  const part = hour < 12 ? "m" : hour < 17 ? "a" : "e";
  const showCheckinCard = !checkin && hour < 17;
  const showThanksCard = !thanks && hour >= 17;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col pb-28">
      {/* courtyard */}
      <section className="relative h-[86dvh] max-h-[760px] min-h-[600px] overflow-hidden [container-type:size]">
        <VillageScene phase={skyPhase(hour)} />
        {festival ? <FestivalDecor decor={festival.decor} /> : null}
        {/* Kili stands on the painted kolam: 22.9% of the painting's height up from its bottom edge */}
        <div className="relative flex h-full flex-col px-4 pb-[calc(max(100cqh,177.7cqw)*0.229-34px)] pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="relative flex items-center justify-between gap-2">
          <div className="min-w-0 rounded-2xl bg-surface/85 px-3.5 py-1.5 shadow-sm backdrop-blur-sm">
            <p className="text-sm font-medium text-ink-2">{t.today}</p>
            <h1 className="text-[1.15rem] font-bold leading-snug text-ink">{t.greet(part, state.name)}</h1>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/settings" aria-label={t.settings} className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-ink-2 shadow-sm">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="relative mt-2 flex items-stretch gap-2">
          <div className="min-w-0 flex-1 rounded-2xl bg-surface/85 px-3 py-1.5 shadow-sm backdrop-blur-sm">
            <p className="text-base font-semibold leading-tight text-ink">
              {kiliName} <span className="text-sm font-medium text-ink-2">· {t.stages[stage]}</span>
            </p>
            <p className="text-xs text-ink-2">{t.shownUp(state.daysShownUp)}</p>
          </div>
          <div ref={bowlRef} key={bowlKey} className={`flex shrink-0 items-center rounded-2xl bg-surface/85 px-3 py-1 shadow-sm backdrop-blur-sm ${bowlKey ? "grain-pop" : ""}`}>
            <GrainBowl compact grains={state.grains} size={state.bowlSize} label={t.bowl} />
          </div>
        </div>
        {/* Kili's line */}
        <div className="relative mx-auto mt-auto max-w-[19rem]" aria-live="polite">
          <p key={shownLine} className="fade-up rounded-2xl bg-surface px-4 py-2.5 text-center text-[0.98rem] text-ink shadow-sm">
            {shownLine}
          </p>
          <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-surface" aria-hidden="true" />
        </div>

        <div className="relative mt-1 flex h-[205px] items-end justify-center">
          {!away || flying ? <CourtyardItems wearing={state.wearing} /> : null}
          {away && !flying ? (
            <div className="flex flex-col items-center text-ink-2">
              <svg viewBox="0 0 200 120" width="190" height="114" aria-hidden="true">
                <path d="M20 110 Q100 -10 185 30" stroke="var(--ink-2)" strokeWidth="2" strokeDasharray="4 7" fill="none" opacity=".5" />
                <g transform="translate(168 14) scale(.12)">
                  <path d="M100 50 C140 50 160 84 158 122 C156 160 132 186 100 186 C66 186 44 160 44 124 C44 84 64 50 100 50 Z" fill="var(--kili-body)" />
                  <path d="M134 92 C150 88 162 98 159 113 C158 119 152 121 148 117 C148 109 143 104 134 105 Z" fill="var(--kili-beak)" />
                </g>
                <path d="M60 112 h80" stroke="#8a5a33" strokeWidth="5" strokeLinecap="round" />
              </svg>
              <p className="text-sm font-medium">{t.flyingCaption(kiliName, placeName)}</p>
            </div>
          ) : (
            <div className={`w-full ${flying ? "fly-away" : ""}`} style={{ transformOrigin: "50% 100%" }}>
              <LiveKili
                size={Math.round(185 * STAGE_SCALE[stage])}
                title={kiliName}
                tapLabel={`${kiliName}: ${t.tapKili}`}
                wear={state.wearing as Wear}
                festival={festival?.kili ?? null}
                cheer={cheer}
                flying={flying}
                onTap={() => say(t.kiliTap[pick(t.kiliTap.length)])}
              />
            </div>
          )}
        </div>
        </div>
      </section>

      {/* the day's list rises over the courtyard like a sheet */}
      <div className="relative z-10 -mt-8 rounded-t-[32px] bg-bg shadow-[0_-10px_30px_rgba(29,42,34,0.14)]">
      <button
        type="button"
        onClick={() => document.getElementById("goals")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        className="flex min-h-12 w-full flex-col items-center justify-center gap-1 pt-2 text-sm font-semibold text-ink-2"
      >
        <span aria-hidden="true" className="h-1.5 w-11 rounded-full bg-line" />
        <span>{t.todaysGoals} · <span className="tabular-nums">{doneCount} / {rows.length}</span></span>
      </button>
      <div className="grid gap-3 px-5 pt-1">
        {/* Kili is back with a story */}
        {returned && journeyPlace ? (
          <section className="fade-up overflow-hidden rounded-sheet border-2 border-turmeric bg-surface" aria-labelledby="back-title">
            <div className="relative">
              <PlaceScene placeKey={journeyPlace.key} className="h-40" />
              <div className="absolute -bottom-4 right-4">
                <Kili size={74} mode="happy" />
              </div>
            </div>
            <div className="px-4 pb-4 pt-3">
              <p className="text-sm font-semibold text-turmeric">{t.journeyTo(placeName)}</p>
              <h2 id="back-title" className="text-xl font-bold text-ink">{t.backTitle(kiliName)}</h2>
              <div className="mt-2 grid gap-1.5 text-[1rem] leading-relaxed text-ink">
                {journeyPlace.story[lang].map((l) => <p key={l}>{l}</p>)}
              </div>
              <label className="mt-4 block">
                <span className="block text-[1rem] font-semibold text-ink">{journeyPlace.question[lang]}</span>
                <input
                  value={answer}
                  maxLength={280}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder={t.yourAnswer}
                  className="mt-2 min-h-13 w-full rounded-card border-2 border-line bg-bg px-4 py-3 text-base text-ink placeholder:text-ink-2/60 focus:border-leaf focus:outline-none"
                />
              </label>
              <p className="mt-3 text-center text-sm font-semibold text-leaf">{t.reward} 📮</p>
              <PrimaryButton
                className="mt-2"
                onClick={() => {
                  buzz(30);
                  updateState((s) => finishJourney(s, answer));
                  setAnswer("");
                  say(t.lineCheers[0]);
                }}
              >
                {t.collect}
              </PrimaryButton>
            </div>
          </section>
        ) : null}

        {/* kind words from friends */}
        {state.vibesIn.some((v) => !v.seen) ? (
          <Link href="/friends" className="pop-in mt-3 flex min-h-14 items-center gap-3 rounded-card bg-turmeric-soft px-4 py-3 font-semibold text-ink">
            <span className="text-2xl" aria-hidden="true">💌</span>
            {t.newVibes(state.vibesIn.filter((v) => !v.seen).length)}
          </Link>
        ) : null}

        {/* morning / night prompts */}
        {showCheckinCard ? (
          <PromptCard icon="☀️" title={t.checkinCardTitle} body={t.checkinCardBody} onClick={() => setSheet("checkin")} />
        ) : null}
        {showThanksCard ? (
          <PromptCard icon="🌙" title={t.thanksCardTitle} body={t.thanksCardBody} onClick={() => setSheet("thanks")} />
        ) : null}
        {checkin || thanks ? (
          <div className="flex flex-wrap gap-2">
            {checkin ? (
              <button type="button" onClick={() => setSheet("checkin")} className="min-h-11 rounded-full bg-leaf-soft px-4 text-sm font-medium text-ink">
                {t.checkinDoneChip}
              </button>
            ) : null}
            {thanks ? (
              <button type="button" onClick={() => setSheet("thanks")} className="min-h-11 rounded-full bg-leaf-soft px-4 text-sm font-medium text-ink">
                {t.thanksDoneChip}
              </button>
            ) : null}
            {!thanks && !showThanksCard ? (
              <button type="button" onClick={() => setSheet("thanks")} className="min-h-11 rounded-full border-2 border-line px-4 text-sm font-medium text-ink-2">
                {t.thanksCardTitle}
              </button>
            ) : null}
          </div>
        ) : null}

        {/* goals */}
        <h2 id="goals" className="mt-1 flex scroll-mt-4 items-baseline justify-between text-lg font-bold text-ink">
          {t.todaysGoals}
          <span className="text-sm font-medium tabular-nums text-ink-2">{doneCount} / {rows.length}</span>
        </h2>
        <ul className="grid gap-2.5">
          {rows.map((r) => {
            const on = isDone(state, r.id, today);
            return (
              <li key={r.id} className="flex items-stretch gap-2">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={(e) => tick(r.id, { x: e.clientX || e.currentTarget.getBoundingClientRect().left + 24, y: e.clientY || e.currentTarget.getBoundingClientRect().top + 24 })}
                  className={`flex min-h-16 flex-1 items-center gap-3 rounded-card border-2 px-4 text-left transition active:scale-[0.99] ${
                    on ? "border-leaf bg-leaf-soft" : "border-line bg-surface"
                  }`}
                >
                  <span className="text-2xl" aria-hidden="true">{r.emoji}</span>
                  <span className="min-w-0 flex-1">
                    {r.id.startsWith("fest:") ? (
                      <span className="block text-xs font-bold text-kumkum">{t.festivalGoalLabel} · {festivalName}</span>
                    ) : null}
                    <span className={`block text-[1.02rem] font-medium text-ink ${on ? "line-through decoration-leaf/60" : ""}`}>{r.title}</span>
                    {r.time ? <span className="block text-sm tabular-nums text-ink-2">{fmtTime(r.time)}</span> : null}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${
                      on ? "tick-pop border-leaf bg-leaf text-leaf-ink" : "border-line"
                    }`}
                  >
                    {on ? (
                      <svg viewBox="0 0 20 20" width="18" height="18">
                        <path d="M5 10.5l3 3 7-7" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : null}
                  </span>
                </button>
                {r.custom ? (
                  <button
                    type="button"
                    aria-label={`${t.removeTask}: ${r.title}`}
                    onClick={() => setState({ tasks: state.tasks.filter((x) => `task:${x.id}` !== r.id) })}
                    className="flex w-11 shrink-0 items-center justify-center rounded-card text-ink-2 active:bg-surface-2"
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                      <path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={() => setSheet("add")}
          className="flex min-h-14 items-center justify-center rounded-card border-2 border-dashed border-leaf/50 text-lg font-semibold text-leaf active:bg-leaf-soft"
        >
          {t.add}
        </button>

        {upcoming.length ? (
          <section className="mt-2">
            <h2 className="mb-2 text-sm font-semibold text-ink-2">{t.upcoming}</h2>
            <ul className="grid gap-1.5">
              {upcoming.map((x) => (
                <li key={x.id} className="flex items-center gap-3 rounded-card bg-surface-2 px-4 py-2.5 text-[0.95rem] text-ink">
                  <span aria-hidden="true">{x.emoji}</span>
                  <span className="flex-1">{x.title}</span>
                  <span className="text-sm tabular-nums text-ink-2">
                    {x.date === addDays(today, 1) ? t.whenTomorrow : x.date!.split("-").reverse().slice(0, 2).join("/")}
                    {x.time ? ` · ${fmtTime(x.time)}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-3">
          <KuralCard t={t} lang={lang} kural={kural} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link href="/share" className="flex min-h-12 items-center justify-center rounded-full bg-leaf-soft px-3 text-center font-semibold text-ink">
            {t.shareLink}
          </Link>
          <Link href="/festivals" className="flex min-h-12 items-center justify-center rounded-full border-2 border-line px-3 text-center font-medium text-ink-2">
            {t.festivalsLink}
          </Link>
        </div>

      </div>
      </div>

      {seeds.map((g) => (
        <span
          key={g.id}
          aria-hidden="true"
          className="grain-fly pointer-events-none fixed z-50 h-3 w-4 rounded-full bg-turmeric shadow"
          style={{ left: g.x - 8, top: g.y - 6, ["--gx" as string]: `${g.gx}px`, ["--gy" as string]: `${g.gy}px` }}
        />
      ))}

      {sheet === "checkin" ? (
        <CheckInSheet
          t={t}
          open
          initial={checkin}
          onClose={() => setSheet(null)}
          onSave={(c) => {
            const before = state;
            const after = saveCheckIn(state, today, c);
            setState(after);
            setSheet(null);
            setCheer((c) => c + 1);
            if (!afterGrain(before, after) && !checkin) say(t.lineCheers[1]);
          }}
        />
      ) : null}
      {sheet === "thanks" ? (
        <ThanksSheet
          t={t}
          open
          initial={thanks}
          onClose={() => setSheet(null)}
          onSave={(text) => {
            const before = state;
            const after = saveThanks(state, today, text);
            setState(after);
            setSheet(null);
            setCheer((c) => c + 1);
            if (!afterGrain(before, after) && thanks === undefined) say(t.lineCheers[2]);
          }}
        />
      ) : null}
      {sheet === "add" ? (
        <AddSheet
          t={t}
          open
          today={today}
          onClose={() => setSheet(null)}
          onAdd={(task) => {
            setState({ tasks: [...state.tasks, { ...task, id: Math.random().toString(36).slice(2, 10) }] });
            setSheet(null);
            say(t.added);
          }}
        />
      ) : null}
      <BottomNav />
    </main>
  );
}

function PromptCard({ icon, title, body, onClick }: { icon: string; title: string; body: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fade-up flex min-h-20 items-center gap-4 rounded-card bg-turmeric-soft px-4 py-3 text-left active:scale-[0.99]"
    >
      <span className="text-3xl" aria-hidden="true">{icon}</span>
      <span className="flex-1">
        <span className="block text-[1.05rem] font-bold text-ink">{title}</span>
        <span className="block text-sm text-ink-2">{body}</span>
      </span>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="text-ink-2">
        <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
