"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/useT";

const TABS = [
  { href: "/today", key: "navToday", icon: "M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" },
  { href: "/shop", key: "navShop", icon: "M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8zM9 8V6a3 3 0 0 1 6 0v2" },
  { href: "/calm", key: "navCalm", icon: "M12 20c-4.5 0-8-3-8-7 3 0 6 1.5 8 4 2-2.5 5-4 8-4 0 4-3.5 7-8 7zM12 17c-2-2.5-2.5-6 0-10 2.5 4 2 7.5 0 10z" },
  { href: "/album", key: "navAlbum", icon: "M4 6h16v12H4zM4 6l8 6 8-6" },
  { href: "/friends", key: "navFriends", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.6-3.6 3.2-6 6.5-6s5.9 2.4 6.5 6zM16 11a3 3 0 1 0 0-6M18 14c2 .6 3.3 2.9 3.5 6h-3" },
] as const;

export function BottomNav() {
  const { t, state } = useT();
  const unseen = state?.vibesIn.filter((v) => !v.seen).length ?? 0;
  const path = usePathname();
  return (
    <nav
      aria-label="Kutti Kili"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto flex max-w-md">
        {TABS.map((tab) => {
          const on =
            path === tab.href ||
            (tab.href === "/calm" && (path.startsWith("/calm") || path === "/help")) ||
            (tab.href === "/friends" && path.startsWith("/friends"));
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[0.74rem] font-medium leading-tight ${on ? "text-leaf" : "text-ink-2"}`}
              >
                <span className="relative">
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                  <path d={tab.icon} stroke="currentColor" strokeWidth="1.9" fill={on ? "currentColor" : "none"} fillOpacity={on ? 0.15 : 0} strokeLinejoin="round" strokeLinecap="round" />
                </svg>
                {tab.href === "/friends" && unseen ? (
                  <span className="absolute -right-1.5 -top-1 h-2.5 w-2.5 rounded-full bg-kumkum ring-2 ring-bg" aria-hidden="true" />
                ) : null}
                </span>
                {t[tab.key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
