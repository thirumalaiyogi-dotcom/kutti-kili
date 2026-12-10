"use client";

import Link from "next/link";
import { useT } from "@/lib/useT";
import { Kili, type Wear } from "@/components/Kili";
import { BottomNav } from "@/components/BottomNav";

const TOOLS = [
  { href: "/calm/breathe", key: "toolBreathe", sub: "toolBreatheSub", emoji: "🌬️", tone: "bg-leaf-soft" },
  { href: "/calm/ground", key: "toolGround", sub: "toolGroundSub", emoji: "🖐️", tone: "bg-turmeric-soft" },
  { href: "/calm/sleep", key: "toolSleep", sub: "toolSleepSub", emoji: "🌙", tone: "bg-surface-2" },
  { href: "/calm/exam", key: "toolExam", sub: "toolExamSub", emoji: "📚", tone: "bg-leaf-soft" },
  { href: "/calm/week", key: "toolInsights", sub: "toolInsightsSub", emoji: "📊", tone: "bg-turmeric-soft" },
] as const;

export default function Calm() {
  const { t, state } = useT();
  if (!state) return <main className="min-h-dvh" />;
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="mt-2 flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-[1.6rem] font-bold tracking-tight text-ink">{t.calmTitle}</h1>
          <p className="mt-1 text-ink-2">{t.calmBody}</p>
        </div>
        <Kili size={84} className="shrink-0" wear={state.wearing as Wear} />
      </div>
      <ul className="mt-5 grid gap-2.5">
        {TOOLS.map((tool) => (
          <li key={tool.href}>
            <Link href={tool.href} className="flex min-h-18 items-center gap-4 rounded-card border-2 border-line bg-surface px-4 py-3 active:scale-[0.99]">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl ${tool.tone}`} aria-hidden="true">{tool.emoji}</span>
              <span className="min-w-0">
                <span className="block text-[1.05rem] font-bold text-ink">{t[tool.key]}</span>
                <span className="block text-sm text-ink-2">{t[tool.sub]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/help" className="mt-4 flex min-h-16 items-center gap-4 rounded-card bg-kumkum/10 px-4 py-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface text-2xl" aria-hidden="true">💬</span>
        <span className="min-w-0">
          <span className="block text-[1.05rem] font-bold text-ink">{t.toolHelp}</span>
          <span className="block text-sm text-ink-2">{t.toolHelpSub}</span>
        </span>
      </Link>
      <BottomNav />
    </main>
  );
}
