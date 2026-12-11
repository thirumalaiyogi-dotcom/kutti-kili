"use client";

import { Sheet } from "@/components/Sheet";
import { VIBES, VIBE_EMOJI, canSend, type Friend, type VibeKey } from "@/lib/social";
import type { LocalState } from "@/lib/store";
import type { useT } from "@/lib/useT";

type T = ReturnType<typeof useT>["t"];

/** Six preset kind words. There is no free text between users, on purpose. */
export function VibeSheet({
  t, state, friend, today, onClose, onSend,
}: { t: T; state: LocalState; friend: Friend | null; today: string; onClose: () => void; onSend: (k: VibeKey) => void }) {
  return (
    <Sheet open={Boolean(friend)} onClose={onClose} title={friend ? t.vibeTitle(friend.name) : ""} closeLabel={t.close}>
      <ul className="grid grid-cols-2 gap-2">
        {VIBES.map((k) => {
          const ok = friend ? canSend(state, friend.id, k, today) : false;
          return (
            <li key={k} className="min-w-0">
              <button
                type="button"
                disabled={!ok}
                onClick={() => onSend(k)}
                className="flex min-h-20 w-full flex-col items-center justify-center gap-1 rounded-card border-2 border-line bg-surface px-2 text-center transition active:scale-[0.98] disabled:opacity-45"
              >
                <span className="text-2xl" aria-hidden="true">{VIBE_EMOJI[k]}</span>
                <span className="break-words text-[0.95rem] font-semibold leading-tight text-ink">{t.vibes[k]}</span>
                {!ok ? <span className="text-[0.7rem] text-ink-2">{t.vibeOncePerDay}</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}
