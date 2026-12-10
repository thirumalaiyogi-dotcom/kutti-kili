"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocalState } from "@/lib/store";
import { Kili } from "@/components/Kili";

export default function Root() {
  const s = useLocalState();
  const router = useRouter();
  useEffect(() => {
    if (!s) return;
    router.replace(s.onboardedAt ? "/today" : "/onboarding");
  }, [s, router]);

  return (
    <main className="grid min-h-dvh place-items-center">
      <Kili size={120} title="குட்டி கிளி" />
    </main>
  );
}
