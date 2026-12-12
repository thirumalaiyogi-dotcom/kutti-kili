"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import Link from "next/link";
import { useT } from "@/lib/useT";
import { Kili } from "@/components/Kili";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useT();
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-5 text-center">
      <Kili size={140} title={t.kiliDefault} mode="still" />
      <h1 className="mt-4 text-2xl font-bold text-ink">{t.errorTitle}</h1>
      <p className="mt-2 text-ink-2">{t.errorBody}</p>
      <button type="button" onClick={() => retry()} className="mt-6 flex min-h-14 w-full items-center justify-center rounded-full bg-leaf text-lg font-semibold text-leaf-ink">
        {t.tryAgain}
      </button>
      <Link href="/today" className="mt-2 flex min-h-12 items-center justify-center px-5 text-base font-medium text-ink-2">
        {t.goHome}
      </Link>
    </main>
  );
}
