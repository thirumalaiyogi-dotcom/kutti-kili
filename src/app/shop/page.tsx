"use client";

import { useState } from "react";
import { setState, todayKey } from "@/lib/store";
import { useT } from "@/lib/useT";
import { buy, ITEMS, toggleWear, weeklyItem, type Item } from "@/lib/shop";
import { Kili, type Wear } from "@/components/Kili";
import { CourtyardItems } from "@/components/Courtyard";
import { KolamBackdrop } from "@/components/Kolam";
import { BottomNav } from "@/components/BottomNav";

export default function Shop() {
  const { t, lang, state } = useT();
  const [note, setNote] = useState<string | null>(null);
  if (!state) return <main className="min-h-dvh" />;
  const today = todayKey(state);
  const weekly = weeklyItem(today);
  const kiliName = state.kiliName || t.kiliDefault;

  const card = (item: Item, isNew = false) => {
    const owned = state.owned.includes(item.key);
    const on = state.wearing[item.slot] === item.key;
    const short = item.price - state.wallet;
    const isOutfit = item.kind === "outfit";
    return (
      <li key={item.key} className={`flex flex-col rounded-card border-2 bg-surface p-3 ${on ? "border-leaf" : "border-line"}`}>
        {isNew ? (
          <span className="mb-1 self-start rounded-full bg-kumkum px-2 py-0.5 text-[0.7rem] font-bold text-bg">{t.newFriday}</span>
        ) : null}
        {/* painted item art (public/shop/<key>.webp) */}
        {/* eslint-disable-next-line @next/next/no-img-element -- small static painting */}
        <img src={`/shop/${item.key}.webp`} alt="" width={96} height={96} loading="lazy" decoding="async" className={`mx-auto object-contain drop-shadow-sm ${item.key === "pottu" ? "my-7 h-10 w-10" : "h-24 w-24"}`} />
        <span className="mt-1 min-h-[2.6rem] text-center text-[0.92rem] font-semibold leading-snug text-ink">{lang === "ta" ? item.ta : item.en}</span>
        {owned ? (
          <button
            type="button"
            aria-pressed={on}
            onClick={() => setState(toggleWear(state, item.key))}
            className={`mt-2 min-h-11 rounded-full px-2 py-1 text-sm font-semibold leading-tight ${on ? "bg-leaf text-leaf-ink" : "border-2 border-leaf text-leaf"}`}
          >
            {on ? (isOutfit ? `✓ ${t.wearing}` : `✓ ${t.placed}`) : isOutfit ? t.wear : t.place}
          </button>
        ) : (
          <button
            type="button"
            disabled={short > 0}
            onClick={() => {
              setState(buy(state, item.key));
              setNote(t.bought);
              try {
                navigator.vibrate?.(30);
              } catch {}
            }}
            className="mt-2 min-h-11 rounded-full bg-turmeric-soft text-sm font-semibold text-ink disabled:opacity-60"
            aria-label={`${lang === "ta" ? item.ta : item.en}: ${t.buy(item.price)}`}
          >
            🌾 {t.buy(item.price)}
          </button>
        )}
        {!owned && short > 0 ? <span className="mt-1 text-center text-[0.72rem] text-ink-2">{t.needMore(short)}</span> : null}
      </li>
    );
  };

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md pb-28">
      <section className="relative overflow-hidden rounded-b-[36px] bg-surface-2 px-5 pb-5 pt-[max(1rem,env(safe-area-inset-top))] text-turmeric/25 dark:text-turmeric/10">
        <KolamBackdrop id="kolam-shop" />
        <h1 className="relative text-[1.6rem] font-bold text-ink">{t.shopTitle}</h1>
        <div className="relative mt-2 flex h-[170px] items-end justify-center">
          <CourtyardItems wearing={state.wearing} />
          <Kili size={140} wear={state.wearing as Wear} title={kiliName} mode="still" />
        </div>
        <div className="relative mt-3 rounded-card bg-surface px-4 py-3 text-center shadow-sm">
          <p className="text-lg font-bold tabular-nums text-ink">🌾 {t.wallet(state.wallet)}</p>
          <p className="text-xs text-ink-2">{t.walletHint}</p>
        </div>
      </section>

      <div className="px-5">
        {note ? <p role="status" className="fade-up mt-4 text-center font-semibold text-leaf">{note}</p> : null}
        <ul className="mt-5 grid grid-cols-2 gap-3">{card(weekly, true)}</ul>
        <h2 className="mb-3 mt-6 text-lg font-bold text-ink">{t.outfits}</h2>
        <ul className="grid grid-cols-2 gap-3">{ITEMS.filter((i) => i.kind === "outfit").map((i) => card(i))}</ul>
        <h2 className="mb-3 mt-6 text-lg font-bold text-ink">{t.courtyardItems}</h2>
        <ul className="grid grid-cols-2 gap-3">{ITEMS.filter((i) => i.kind === "courtyard").map((i) => card(i))}</ul>
      </div>
      <BottomNav />
    </main>
  );
}
