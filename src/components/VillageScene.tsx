"use client";

import { useEffect, useRef } from "react";
import type { SkyPhase } from "@/lib/sky";

/** The painting for each part of the day (dawn reuses the day painting with a warm wash). */
const PAINTING: Record<SkyPhase, string> = {
  dawn: "/village/day.webp",
  day: "/village/day.webp",
  dusk: "/village/dusk.webp",
  night: "/village/night.webp",
};

/** Festivals that have their own painted courtyard (used from dawn to dusk). */
const FESTIVE_PAINTING: Record<string, string> = {
  pongal: "/village/pongal.webp",
};

/** True when this festival's look comes from a painting rather than drawn decorations. */
export function paintedFestival(decor: string | undefined, phase: SkyPhase) {
  return !!decor && phase !== "night" && decor in FESTIVE_PAINTING;
}

/** Size of the paintings, in px. Overlays below are drawn in the same space. */
export const VILLAGE_W = 941;
export const VILLAGE_H = 1672;

/**
 * Kili's home: a painted Tamil Nadu village courtyard, with small living things on top
 * (a butterfly, falling neem leaves, birds, fireflies at night).
 * The painting is anchored to the bottom and covers the box, so only sky gets cropped.
 * It moves a little slower than the page when scrolling, which gives depth.
 */
export function VillageScene({ phase, decor }: { phase: SkyPhase; decor?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const night = phase === "night";

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => el.style.setProperty("--sy", String(Math.min(window.scrollY, 900))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={root} className="village pointer-events-none absolute inset-0 overflow-hidden" data-phase={phase} aria-hidden="true">
      <div className="v-far absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element -- one decorative painting, already sized */}
        <img
          src={decor && paintedFestival(decor, phase) ? FESTIVE_PAINTING[decor] : PAINTING[phase]}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-bottom"
        />
        {phase === "dawn" && !paintedFestival(decor, phase) ? <div className="absolute inset-0 bg-gradient-to-b from-[#f7a58c]/45 via-[#fbd3a5]/25 to-transparent mix-blend-multiply" /> : null}
      </div>

      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${VILLAGE_W} ${VILLAGE_H}`} preserveAspectRatio="xMidYMax slice">
        {!night ? (
          <g className="v-birds" fill="none" stroke="#3b4a52" strokeWidth="4" strokeLinecap="round" opacity=".55">
            <path d="M0 0 q12 -12 24 0 q12 -12 24 0" />
            <path d="M44 -28 q10 -10 20 0 q10 -10 20 0" />
            <path d="M74 14 q8 -8 16 0 q8 -8 16 0" />
          </g>
        ) : (
          FIREFLIES.map(([x, y], i) => (
            <circle key={i} className="v-firefly" cx={x} cy={y} r="5" fill="#fff3a0" style={{ animationDelay: `${i * 0.9}s` }} />
          ))
        )}
        {!night ? (
          <>
            <path className="v-leaf" d="M300 380 c10 -14 28 -14 34 0 c-10 14 -28 14 -34 0 Z" fill="#7cbd4a" />
            <path className="v-leaf v-leaf-2" d="M520 300 c10 -14 28 -14 34 0 c-10 14 -28 14 -34 0 Z" fill="#8fc95a" />
          </>
        ) : null}
        {phase === "day" || phase === "dawn" ? (
          <g className="v-butterfly">
            <g className="v-wings">
              <path d="M0 0 C-22 -28 -38 -4 -22 10 C-32 24 -14 28 0 10 Z" fill="#f2a33a" />
              <path d="M0 0 C22 -28 38 -4 22 10 C32 24 14 28 0 10 Z" fill="#f2a33a" />
              <circle cx="-18" cy="-6" r="3.6" fill="#7a3d12" />
              <circle cx="18" cy="-6" r="3.6" fill="#7a3d12" />
            </g>
            <path d="M0 -8 V18" stroke="#3a2a1a" strokeWidth="3.6" strokeLinecap="round" />
          </g>
        ) : null}
      </svg>
    </div>
  );
}

const FIREFLIES: [number, number][] = [[120, 520], [330, 420], [610, 700], [90, 860], [760, 960], [260, 980], [540, 520]];
