/**
 * What the one-time ₹99 unlock adds. Everything that helps on a hard day stays free:
 * check-in, help numbers, grounding, the calm breathing pattern, rain and veena sounds, daily and weekly cards.
 */
export type PremiumState = { premium: { token: string; paymentId: string; at: string } | null };

export const FREE_SOUNDS = ["rain", "veena"] as const;
export const FREE_PATTERNS = ["calm"] as const;
/** Exam presets by index: 25+5 is free, 50+10 is part of the unlock. */
export const FREE_PRESETS = [0] as const;
export const FREE_CARDS = ["day", "week"] as const;

export const PREMIUM_LIST = ["sounds", "breaths", "exam", "month"] as const;
export type PremiumPerk = (typeof PREMIUM_LIST)[number];

export function isPremium(s: Partial<PremiumState> | null | undefined): boolean {
  const p = s?.premium;
  return !!p && /^pay_[A-Za-z0-9]+\.[0-9a-f]{64}$/.test(p.token) && p.token.startsWith(`${p.paymentId}.`);
}

export function soundOpen(s: Partial<PremiumState> | null | undefined, key: string): boolean {
  return (FREE_SOUNDS as readonly string[]).includes(key) || isPremium(s);
}
export function patternOpen(s: Partial<PremiumState> | null | undefined, key: string): boolean {
  return (FREE_PATTERNS as readonly string[]).includes(key) || isPremium(s);
}
export function presetOpen(s: Partial<PremiumState> | null | undefined, i: number): boolean {
  return (FREE_PRESETS as readonly number[]).includes(i) || isPremium(s);
}
export function cardOpen(s: Partial<PremiumState> | null | undefined, kind: string): boolean {
  return (FREE_CARDS as readonly string[]).includes(kind) || isPremium(s);
}

/** ₹ from paise, Indian style: 9900 -> "₹99", 123450 -> "₹1,234.50". */
export function rupees(paise: number): string {
  const r = paise / 100;
  const s = r.toLocaleString("en-IN", { minimumFractionDigits: r % 1 ? 2 : 0, maximumFractionDigits: 2 });
  return `₹${s}`;
}
