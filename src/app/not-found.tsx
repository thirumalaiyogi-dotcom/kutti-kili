"use client";

import Link from "next/link";
import { useT } from "@/lib/useT";
import { Kili } from "@/components/Kili";

export default function NotFound() {
  const { t } = useT();
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-5 text-center">
      <Kili size={140} title={t.kiliDefault} />
      <h1 className="mt-4 text-2xl font-bold text-ink">{t.notFoundTitle}</h1>
      <p className="mt-2 text-ink-2">{t.notFoundBody}</p>
      <Link href="/" className="mt-6 flex min-h-14 w-full items-center justify-center rounded-full bg-leaf text-lg font-semibold text-leaf-ink">
        {t.goHome}
      </Link>
    </main>
  );
}
