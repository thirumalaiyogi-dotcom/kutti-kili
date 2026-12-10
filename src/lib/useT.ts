"use client";
import { strings } from "./i18n";
import { useLocalState } from "./store";

export function useT() {
  const s = useLocalState();
  const lang = s?.lang ?? "ta";
  return { t: strings[lang], lang, state: s };
}
