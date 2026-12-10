"use client";

import { useMemo, useState } from "react";
import { Sheet } from "@/components/Sheet";
import { MoodFace } from "@/components/MoodFace";
import { PrimaryButton } from "@/components/ui";
import Link from "next/link";
import { parseTask } from "@/lib/parse";
import { needsHelpCard } from "@/lib/calm";
import { addDays } from "@/lib/dates";
import type { CheckIn } from "@/lib/loop";
import type { useT } from "@/lib/useT";

type T = ReturnType<typeof useT>["t"];

const FEELINGS = ["calm", "excited", "grateful", "hopeful", "tired", "worried", "anxious", "angry", "lonely"] as const;

export function CheckInSheet({
  t, open, onClose, initial, onSave,
}: { t: T; open: boolean; onClose: () => void; initial?: CheckIn; onSave: (c: CheckIn) => void }) {
  const [mood, setMood] = useState(initial?.mood ?? 0);
  const [feelings, setFeelings] = useState<string[]>(initial?.feelings ?? []);
  const [note, setNote] = useState(initial?.note ?? "");
  return (
    <Sheet open={open} onClose={onClose} title={t.checkinTitle} closeLabel={t.close}>
      <div className="grid grid-cols-5 gap-1" role="radiogroup" aria-label={t.checkinTitle}>
        {[1, 2, 3, 4, 5].map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mood === m}
            onClick={() => setMood(m)}
            className={`flex min-h-24 flex-col items-center justify-start gap-1 rounded-2xl px-0.5 pt-2 text-center transition ${
              mood === m ? "bg-leaf-soft ring-2 ring-leaf" : "active:bg-surface-2"
            }`}
          >
            <span className={mood === m ? "tick-pop" : ""}><MoodFace mood={m} size={44} /></span>
            <span className="text-[0.72rem] font-medium leading-tight text-ink-2">{t.moods[m - 1]}</span>
          </button>
        ))}
      </div>
      <p className="mb-2 mt-5 text-sm font-medium text-ink-2">{t.feelingsLabel}</p>
      <div className="flex flex-wrap gap-2">
        {FEELINGS.map((f) => {
          const on = feelings.includes(f);
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => setFeelings(on ? feelings.filter((x) => x !== f) : [...feelings, f])}
              className={`min-h-11 rounded-full border-2 px-4 text-[0.95rem] font-medium transition ${
                on ? "border-leaf bg-leaf-soft text-ink" : "border-line bg-surface text-ink-2"
              }`}
            >
              {t.feelings[f]}
            </button>
          );
        })}
      </div>
      <label className="mt-5 block">
        <span className="mb-2 block text-sm font-medium text-ink-2">{t.noteLabel}</span>
        <input
          value={note}
          maxLength={140}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t.notePlaceholder}
          className="min-h-13 w-full rounded-card border-2 border-line bg-surface px-4 py-3 text-base text-ink placeholder:text-ink-2/60 focus:border-leaf focus:outline-none"
        />
      </label>
      {needsHelpCard(note) ? (
        <div role="note" className="mt-4 rounded-card border-2 border-kumkum/40 bg-surface px-4 py-3">
          <p className="font-bold text-ink">{t.helpCardTitle}</p>
          <p className="mt-1 text-sm text-ink">{t.helpCardBody}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href="tel:14416" className="flex min-h-11 items-center rounded-full bg-leaf px-4 font-semibold text-leaf-ink">{t.call} 14416</a>
            <Link href="/help" className="flex min-h-11 items-center rounded-full border-2 border-line px-4 font-medium text-ink">{t.lowMoodHelp}</Link>
          </div>
        </div>
      ) : mood > 0 && mood <= 2 ? (
        <div className="mt-4 rounded-card bg-turmeric-soft px-4 py-3 text-sm text-ink">
          <p>{t.lowMoodLine}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link href="/calm/breathe" className="flex min-h-11 items-center rounded-full bg-surface px-4 font-medium text-ink">🌬️ {t.lowMoodBreathe}</Link>
            <Link href="/help" className="flex min-h-11 items-center rounded-full bg-surface px-4 font-medium text-ink">💬 {t.lowMoodHelp}</Link>
          </div>
        </div>
      ) : null}
      <PrimaryButton className="mt-5" disabled={!mood} onClick={() => onSave({ mood, feelings, note: note.trim() })}>
        {t.save}
      </PrimaryButton>
    </Sheet>
  );
}

export function ThanksSheet({
  t, open, onClose, initial, onSave,
}: { t: T; open: boolean; onClose: () => void; initial?: string; onSave: (text: string) => void }) {
  const [text, setText] = useState(initial ?? "");
  return (
    <Sheet open={open} onClose={onClose} title={t.thanksTitle} closeLabel={t.close}>
      <textarea
        value={text}
        maxLength={280}
        rows={3}
        onChange={(e) => setText(e.target.value)}
        placeholder={t.thanksPlaceholder}
        aria-label={t.thanksTitle}
        className="w-full resize-none rounded-card border-2 border-line bg-surface px-4 py-3 text-lg text-ink placeholder:text-ink-2/60 focus:border-leaf focus:outline-none"
      />
      <PrimaryButton className="mt-4" disabled={!text.trim()} onClick={() => onSave(text.trim())}>
        {t.save}
      </PrimaryButton>
    </Sheet>
  );
}

export function AddSheet({
  t, open, onClose, today, onAdd,
}: {
  t: T; open: boolean; onClose: () => void; today: string;
  onAdd: (task: { title: string; emoji: string; date: string | null; time: string | null }) => void;
}) {
  const [text, setText] = useState("");
  const parsed = useMemo(() => (text.trim() ? parseTask(text, today) : null), [text, today]);
  const when = (d: string | null) =>
    d === null ? t.whenDaily : d === today ? t.whenToday : d === addDays(today, 1) ? t.whenTomorrow : d.split("-").reverse().slice(0, 2).join("/");
  const fmt = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  };
  return (
    <Sheet open={open} onClose={onClose} title={t.addTitle} closeLabel={t.close}>
      <p className="-mt-1 mb-3 text-sm text-ink-2">{t.addHint}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (parsed?.title) {
            onAdd(parsed);
            setText("");
          }
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.addPlaceholder}
          aria-label={t.addTitle}
          enterKeyHint="done"
          className="min-h-14 w-full rounded-card border-2 border-line bg-surface px-4 text-lg text-ink placeholder:text-ink-2/60 focus:border-leaf focus:outline-none"
        />
        <div className="mt-3 min-h-12" aria-live="polite">
          {parsed?.title ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-2xl" aria-hidden="true">{parsed.emoji}</span>
              <span className="text-lg font-semibold text-ink">{parsed.title}</span>
              <span className="rounded-full bg-leaf-soft px-3 py-1 text-sm font-medium text-ink">{when(parsed.date)}</span>
              {parsed.time ? (
                <span className="rounded-full bg-turmeric-soft px-3 py-1 text-sm font-medium tabular-nums text-ink">{fmt(parsed.time)}</span>
              ) : null}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {t.addExamples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setText(ex)}
                  className="min-h-10 rounded-full border-2 border-dashed border-line px-3 text-sm text-ink-2"
                >
                  {ex}
                </button>
              ))}
            </div>
          )}
        </div>
        <PrimaryButton type="submit" className="mt-4" disabled={!parsed?.title}>
          {t.addButton}
        </PrimaryButton>
      </form>
    </Sheet>
  );
}
