/**
 * Kili's shop. Prices are in saved grains (the wallet), which grow with every
 * grain earned. Nothing here can be bought with real money.
 */
import { daysBetween } from "./dates.ts";

export type Slot = "neck" | "body" | "eyes" | "head" | "ground" | "left" | "right" | "back" | "side";

export type Item = {
  key: string;
  slot: Slot;
  kind: "outfit" | "courtyard";
  price: number;
  emoji: string;
  ta: string;
  en: string;
  /** colour for variants (silk pavadai etc.) */
  color?: string;
};

export const ITEMS: Item[] = [
  { key: "jasmine", slot: "neck", kind: "outfit", price: 12, emoji: "🌼", ta: "மல்லிகை மாலை", en: "Jasmine garland" },
  { key: "angavastram", slot: "body", kind: "outfit", price: 25, emoji: "🧣", ta: "வேஷ்டி அங்கவஸ்திரம்", en: "Veshti angavastram" },
  { key: "pavadai-red", slot: "body", kind: "outfit", price: 25, emoji: "👗", ta: "அரக்குப் பட்டுப் பாவாடை", en: "Maroon silk pavadai", color: "#a3203a" },
  { key: "glasses", slot: "eyes", kind: "outfit", price: 15, emoji: "🕶️", ta: "கூலிங் கிளாஸ்", en: "Cooling glasses" },
  { key: "pottu", slot: "head", kind: "outfit", price: 5, emoji: "🔴", ta: "குங்குமப் பொட்டு", en: "Kumkum pottu" },
  { key: "chutti", slot: "head", kind: "outfit", price: 20, emoji: "💎", ta: "நெற்றிச் சுட்டி", en: "Nethi chutti" },
  { key: "kolam", slot: "ground", kind: "courtyard", price: 8, emoji: "✳️", ta: "கோலம்", en: "Kolam" },
  { key: "lamp", slot: "left", kind: "courtyard", price: 15, emoji: "🪔", ta: "பித்தளைக் குத்துவிளக்கு", en: "Brass lamp" },
  { key: "tulsi", slot: "right", kind: "courtyard", price: 15, emoji: "🪴", ta: "துளசி மாடம்", en: "Tulsi pot" },
  { key: "swing", slot: "back", kind: "courtyard", price: 30, emoji: "🪢", ta: "மர ஊஞ்சல்", en: "Wooden swing" },
  { key: "coffee", slot: "side", kind: "courtyard", price: 10, emoji: "☕", ta: "ஃபில்டர் காபி டம்ளர்", en: "Filter coffee tumbler" },
];

/** One new item arrives every Friday and stays in the shop for that week. */
export const WEEKLY: Item[] = [
  { key: "pavadai-mango", slot: "body", kind: "outfit", price: 25, emoji: "👗", ta: "மாம்பழ மஞ்சள் பாவாடை", en: "Mango-yellow silk pavadai", color: "#e9a81f" },
  { key: "pavadai-peacock", slot: "body", kind: "outfit", price: 25, emoji: "👗", ta: "மயில் நீலப் பாவாடை", en: "Peacock-blue silk pavadai", color: "#1f6f8b" },
  { key: "rose", slot: "neck", kind: "outfit", price: 12, emoji: "🌹", ta: "ரோஜா மாலை", en: "Rose garland" },
  { key: "pavadai-pink", slot: "body", kind: "outfit", price: 25, emoji: "👗", ta: "ரோஜாப் பூ நிறப் பாவாடை", en: "Rose-pink silk pavadai", color: "#d94f7c" },
  { key: "kolam-color", slot: "ground", kind: "courtyard", price: 12, emoji: "🌈", ta: "வண்ணக் கோலம்", en: "Colour kolam" },
];

// A known Friday to count weeks from.
const FRIDAY_ZERO = "2026-12-04";

export function weeklyItem(today: string): Item {
  const weeks = Math.floor(daysBetween(FRIDAY_ZERO, today) / 7);
  return WEEKLY[((weeks % WEEKLY.length) + WEEKLY.length) % WEEKLY.length];
}

export function itemByKey(key: string): Item | undefined {
  return [...ITEMS, ...WEEKLY].find((i) => i.key === key);
}

export type ShopState = { wallet: number; owned: string[]; wearing: Partial<Record<Slot, string>> };

export function buy<S extends ShopState>(s: S, key: string): S {
  const item = itemByKey(key);
  if (!item || s.owned.includes(key) || s.wallet < item.price) return s;
  return { ...s, wallet: s.wallet - item.price, owned: [...s.owned, key], wearing: { ...s.wearing, [item.slot]: key } };
}

/** Put on, or take off if already wearing. */
export function toggleWear<S extends ShopState>(s: S, key: string): S {
  const item = itemByKey(key);
  if (!item || !s.owned.includes(key)) return s;
  const wearing = { ...s.wearing };
  if (wearing[item.slot] === key) delete wearing[item.slot];
  else wearing[item.slot] = key;
  return { ...s, wearing };
}
