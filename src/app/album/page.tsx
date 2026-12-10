"use client";

import Link from "next/link";
import { useT } from "@/lib/useT";
import { PLACES } from "@/lib/places";
import { Postcard } from "@/components/Postcard";
import { BottomNav } from "@/components/BottomNav";

export default function Album() {
  const { t, lang, state } = useT();
  if (!state) return <main className="min-h-dvh" />;
  const got = state.postcards;
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="flex h-12 items-center">
        <Link href="/today" aria-label={t.back} className="-ml-2 flex h-12 w-12 items-center justify-center rounded-full text-ink-2 active:bg-surface-2">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
      <h1 className="mt-2 text-[1.75rem] font-bold tracking-tight text-ink">{t.albumTitle}</h1>
      <p className="mt-1 text-ink-2">{t.albumCount(got.length, PLACES.length)}</p>
      {got.length === 0 ? <p className="mt-4 rounded-card bg-leaf-soft px-4 py-3 text-sm text-ink">{t.albumEmpty}</p> : null}
      <ul className="mt-5 grid grid-cols-2 gap-3">
        {PLACES.map((p) => {
          const have = got.includes(p.key);
          return (
            <li key={p.key}>
              <Postcard placeKey={p.key} name={have ? (lang === "ta" ? p.ta : p.en) : t.albumLocked} locked={!have} />
              {have && state.journeyNotes[p.key] ? (
                <p className="mt-1 px-1 text-xs italic text-ink-2">“{state.journeyNotes[p.key]}”</p>
              ) : null}
            </li>
          );
        })}
      </ul>
      <BottomNav />
    </main>
  );
}
