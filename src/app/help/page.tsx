"use client";

import { useT } from "@/lib/useT";
import { Kili, type Wear } from "@/components/Kili";
import { CalmHeader } from "@/components/CalmHeader";

export default function Help() {
  const { t, state } = useT();
  const lines = [
    { title: `${t.teleManas} 14416`, sub: t.teleManasSub, alt: t.teleManasAlt, tel: "14416", main: true },
    { title: t.health104, sub: t.health104Sub, tel: "104" },
    { title: t.emergency, sub: t.emergencySub, tel: "112" },
  ];
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
      <CalmHeader title={t.helpTitle} back={t.back2} />
      <div className="mt-2 flex items-start gap-3">
        <p className="flex-1 text-lg text-ink">{t.helpBody}</p>
        <Kili size={72} className="shrink-0" wear={(state?.wearing ?? {}) as Wear} />
      </div>
      <ul className="mt-5 grid gap-3">
        {lines.map((l) => (
          <li key={l.tel} className={`rounded-card border-2 p-4 ${l.main ? "border-leaf bg-leaf-soft" : "border-line bg-surface"}`}>
            <p className="text-xl font-bold text-ink">{l.title}</p>
            <p className="mt-1 text-ink-2">{l.sub}</p>
            <a
              href={`tel:${l.tel}`}
              className="mt-3 flex min-h-14 items-center justify-center gap-2 rounded-full bg-leaf px-6 text-lg font-semibold text-leaf-ink"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="currentColor" />
              </svg>
              {t.call} {l.tel}
            </a>
            {l.alt ? (
              <a href="tel:18008914416" className="mt-1 flex min-h-11 items-center justify-center text-base font-medium text-ink-2 underline">
                {l.alt}
              </a>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-ink-2">{t.helpNote}</p>
    </main>
  );
}
