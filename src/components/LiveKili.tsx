"use client";

import { useEffect, useRef, useState } from "react";
import { Kili, type FestivalLook, type KiliAction, type Wear } from "./Kili";
import { clip, play } from "@/lib/sfx";

type Props = {
  size: number;
  title: string;
  wear?: Wear;
  festival?: FestivalLook | null;
  /** change this number to make Kili celebrate (hop + chirp) */
  cheer?: number;
  /** Kili is leaving on a journey */
  flying?: boolean;
  /** what Kili says when tapped */
  onTap?: () => void;
  tapLabel?: string;
};

/**
 * The owner's image-to-video clips of this same Kili, background keyed out (public/kili/anim).
 * rect = where the clip's frame sits, in the rig's 200x220 units, measured so beak and feet line up.
 * once = plays one time from the start (a fresh blob URL restarts the animation each time).
 */
const FILMS: Partial<Record<KiliAction, { rect: [number, number, number, number]; once?: boolean }>> = {
  idle: { rect: [7, 21, 186, 186] },
  sleep: { rect: [7, 21, 186, 186] },
  hop: { rect: [-30, -35, 260, 250], once: true },
  peck: { rect: [-30, -15, 260, 230], once: true },
  fly: { rect: [-40, -300, 420, 507], once: true },
};
/** How long the one-time clips run, so the behaviour loop waits for them. */
const HOP_MS = 4600;
const PECK_MS = 5200;
const blobs = new Map<string, Promise<Blob | null>>();
function filmBlob(name: string): Promise<Blob | null> {
  let p = blobs.get(name);
  if (!p) {
    p = fetch(`/kili/anim/${name}.webp`)
      .then((r) => (r.ok ? r.blob() : null))
      .catch(() => null);
    blobs.set(name, p);
  }
  return p;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const isNight = () => {
  const h = new Date().getHours();
  return h >= 22 || h < 5;
};
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Kili living in the courtyard: wanders, pecks at grains, looks around, naps at night,
 * hops and chirps when tapped or when you finish something.
 */
export function LiveKili({ size, title, wear, festival, cheer = 0, flying = false, onTap, tapLabel }: Props) {
  const [action, setAction] = useState<KiliAction>("idle");
  const [x, setX] = useState(50); // % across the courtyard
  const [walkMs, setWalkMs] = useState(0);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [hearts, setHearts] = useState<number[]>([]);
  const [seed, setSeed] = useState<number | null>(null);
  const [filmReady, setFilmReady] = useState<string | null>(null);
  const [canFilm, setCanFilm] = useState(false);
  const [onceUrl, setOnceUrl] = useState<{ action: KiliAction; url: string } | null>(null);
  const plain = !festival && !(wear && Object.values(wear).some(Boolean));
  const filmOn = useRef(false);
  useEffect(() => {
    filmOn.current = plain && canFilm;
  }, [plain, canFilm]);
  useEffect(() => {
    const id = setTimeout(() => setCanFilm(!reducedMotion()), 0);
    // fetch the one-time clips early so the first tap is ready
    ["hop", "peck", "fly"].forEach((n) => void filmBlob(n));
    return () => clearTimeout(id);
  }, []);
  // A one-time clip gets a fresh blob URL each time, so it starts from its first frame.
  useEffect(() => {
    const f = FILMS[action];
    if (!f?.once || !filmOn.current) return;
    let url = "";
    let live = true;
    void filmBlob(action).then((b) => {
      if (!b || !live) return;
      url = URL.createObjectURL(b);
      setOnceUrl({ action, url });
    });
    return () => {
      live = false;
      if (url) setTimeout(() => URL.revokeObjectURL(url), 500);
    };
  }, [action]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busy = useRef(false); // a hop or tap reaction is playing
  const xRef = useRef(50);
  const lastCheer = useRef(cheer);

  const later = (fn: () => void, ms: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(fn, ms);
  };

  // The behaviour loop: one small choice every few seconds.
  useEffect(() => {
    if (flying) return;
    const still = reducedMotion();
    const next = () => {
      if (busy.current) return later(next, 800);
      if (isNight()) {
        setAction("sleep");
        return later(next, 20_000);
      }
      if (still) {
        setAction("idle");
        return;
      }
      const roll = Math.random();
      if (roll < 0.42) {
        // wander somewhere new
        const to = Math.round(rand(22, 78));
        const dist = Math.abs(to - xRef.current);
        if (dist < 8) {
          setAction("look");
          return later(next, rand(1800, 2600));
        }
        const ms = dist * 70;
        setFacing(to > xRef.current ? 1 : -1);
        setWalkMs(ms);
        setAction("walk");
        setX(to);
        xRef.current = to;
        later(() => {
          setAction("idle");
          later(next, rand(1200, 2400));
        }, ms);
      } else if (roll < 0.7) {
        setSeed(Date.now());
        setAction("peck");
        later(() => {
          setSeed(null);
          setAction("idle");
          later(next, rand(1500, 3000));
        }, filmOn.current ? PECK_MS : 2600);
      } else if (roll < 0.85) {
        setAction("look");
        later(() => {
          setAction("idle");
          later(next, rand(1500, 3000));
        }, 2400);
      } else {
        setAction("idle");
        later(next, rand(2500, 4500));
      }
    };
    later(next, rand(1200, 2200));
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
     
  }, [flying]);

  const celebrate = (sound: "chirp" | "chirp2") => {
    busy.current = true;
    setWalkMs(0);
    setSeed(null);
    setAction("hop");
    // Kili's own recorded voice when tapped; the little synth tweet for cheers from goals.
    if (sound === "chirp") clip("kural", { volume: 0.7, maxSec: 1.8, fadeOut: 0.5 });
    else play(sound);
    setHearts((h) => [...h.slice(-4), Date.now()]);
    setTimeout(() => {
      busy.current = false;
      setAction("idle");
    }, filmOn.current ? HOP_MS : 1500);
  };

  // Something good happened outside (a goal ticked, a check-in saved).
  useEffect(() => {
    if (cheer === lastCheer.current) return;
    lastCheer.current = cheer;
    const id = setTimeout(() => celebrate("chirp2"), 0);
    return () => clearTimeout(id);
     
  }, [cheer]);

  useEffect(() => {
    if (!flying) return;
    const id = setTimeout(() => {
      setAction("fly");
      clip("siragu", { volume: 0.7, maxSec: 2.6, fadeOut: 0.8 });
    }, 0);
    return () => clearTimeout(id);
  }, [flying]);

  const tap = () => {
    onTap?.();
    if (action === "sleep") {
      play("yawn");
      setAction("look");
      later(() => setAction(isNight() ? "sleep" : "idle"), 4000);
      return;
    }
    celebrate("chirp");
  };

  const h = Math.round((size * 220) / 200);
  // With no outfit or festival look, Kili is the painted video; the rig covers walking, looking and outfits.
  const film = FILMS[action];
  const filmSrc = !film || !plain || !canFilm ? null : film.once ? (onceUrl?.action === action ? onceUrl.url : null) : `/kili/anim/${action}.webp`;
  const filmed = !!filmSrc && filmReady === filmSrc;
  const u = size / 200;
  return (
    <div className="relative w-full" style={{ height: h + 6 }}>
      <div
        className="live-kili absolute bottom-0"
        style={{ left: `${x}%`, transform: "translateX(-50%)", transitionDuration: `${walkMs}ms` }}
      >
        {seed ? (
          <span
            key={seed}
            aria-hidden="true"
            className="peck-seed absolute bottom-1 h-2 w-3 rounded-full bg-turmeric"
            style={{ left: facing === 1 ? "72%" : "18%" }}
          />
        ) : null}
        {hearts.map((k) => (
          <span key={k} aria-hidden="true" className="heart-up pointer-events-none absolute left-1/2 top-2 text-2xl">
            💚
          </span>
        ))}
        <button
          type="button"
          onClick={tap}
          aria-label={tapLabel ?? title}
          className="block rounded-full focus-visible:outline-offset-4"
        >
          <span className="flip relative block" style={{ transform: `scaleX(${facing})` }}>
            <span className={`block ${filmed ? "invisible" : ""}`}>
              <Kili size={size} action={action} title={title} wear={wear} festival={festival} />
            </span>
            {filmSrc && film ? (
              // eslint-disable-next-line @next/next/no-img-element -- animated webp clip
              <img
                key={filmSrc}
                src={filmSrc}
                alt=""
                aria-hidden="true"
                onLoad={() => setFilmReady(filmSrc)}
                className="pointer-events-none absolute max-w-none"
                style={{
                  left: film.rect[0] * u,
                  top: film.rect[1] * u,
                  width: film.rect[2] * u,
                  height: film.rect[3] * u,
                  opacity: filmed ? 1 : 0,
                }}
              />
            ) : null}
          </span>
        </button>
      </div>
    </div>
  );
}
