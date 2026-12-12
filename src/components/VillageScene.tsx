"use client";

import { useEffect, useRef } from "react";
import { SKY, type SkyPhase } from "@/lib/sky";

/**
 * Kili's home: a Tamil Nadu village courtyard drawn in layers.
 * Far layers (sky, hills) move slower than the courtyard when the page scrolls,
 * which gives the scene depth. Everything here is decoration (aria-hidden).
 * The drawing is 400 x 600 and anchored to the bottom, so the ground stays put
 * on every screen and only the sky is cropped.
 */
export function VillageScene({ phase }: { phase: SkyPhase }) {
  const root = useRef<HTMLDivElement>(null);
  const sky = SKY[phase];
  const night = phase === "night";
  const day = phase === "day";

  // Parallax: write the scroll offset to a CSS variable; layers multiply it by their depth.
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
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 600" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="v-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky.top} />
            <stop offset="0.62" stopColor={sky.low} />
          </linearGradient>
          <linearGradient id="v-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky.ground[0]} />
            <stop offset="1" stopColor={sky.ground[1]} />
          </linearGradient>
          <radialGradient id="v-sun">
            <stop offset="0" stopColor={phase === "day" ? "#fff6c9" : "#ffd59a"} />
            <stop offset="0.45" stopColor={phase === "day" ? "#ffe27a" : "#ff9f5a"} stopOpacity="0.9" />
            <stop offset="1" stopColor={phase === "day" ? "#ffe27a" : "#ff9f5a"} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="v-glow">
            <stop offset="0" stopColor="#ffd36b" stopOpacity="0.85" />
            <stop offset="1" stopColor="#ffd36b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="v-shade" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#5a3a22" stopOpacity="0.28" />
            <stop offset="1" stopColor="#5a3a22" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ---------- far: sky, sun or moon, clouds, birds ---------- */}
        <g className="v-far">
          <rect x="-40" y="-200" width="480" height="620" fill="url(#v-sky)" />
          {night ? (
            <g>
              {STARS.map(([x, y, r], i) => (
                <circle key={i} className="v-star" cx={x} cy={y} r={r} fill="#fff8e1" style={{ animationDelay: `${(i % 7) * 0.6}s` }} />
              ))}
              <circle cx="312" cy="96" r="40" fill="url(#v-glow)" opacity=".35" />
              <circle cx="312" cy="96" r="18" fill="#fdf3cf" />
              <circle cx="320" cy="90" r="16" fill={sky.top} />
            </g>
          ) : (
            <g>
              <circle cx={SUN[phase][0]} cy={SUN[phase][1]} r="70" fill="url(#v-sun)" />
              <circle cx={SUN[phase][0]} cy={SUN[phase][1]} r="22" fill={phase === "day" ? "#ffe8a0" : "#ffb36b"} />
            </g>
          )}
          <g className="v-cloud v-cloud-a" opacity={night ? 0.18 : 0.92}>
            <Cloud x={40} y={120} s={1} />
          </g>
          <g className="v-cloud v-cloud-b" opacity={night ? 0.14 : 0.85}>
            <Cloud x={230} y={190} s={0.75} />
          </g>
          {!night ? (
            <g className="v-birds" fill="none" stroke="#3b4a52" strokeWidth="1.6" strokeLinecap="round" opacity=".55">
              <path d="M0 0 q5 -5 10 0 q5 -5 10 0" />
              <path d="M18 -12 q4 -4 8 0 q4 -4 8 0" />
              <path d="M30 6 q3 -3 6 0 q3 -3 6 0" />
            </g>
          ) : null}
        </g>

        {/* ---------- middle: hills, gopuram, coconut palms, paddy ---------- */}
        <g className="v-mid">
          <path d="M-40 330 Q40 268 120 300 T280 290 T440 300 V360 H-40 Z" fill={night ? "#2b4a45" : "#9cc79a"} />
          <path d="M-40 340 Q70 300 170 322 T440 318 V360 H-40 Z" fill={night ? "#24403b" : "#7fb57f"} />
          {/* a small temple tower far away */}
          <g transform="translate(150 262)" fill={night ? "#3a3f5c" : "#d9b98d"} opacity=".9">
            <path d="M0 50 L4 34 H32 L36 50 Z" />
            <path d="M5 34 L8 22 H28 L31 34 Z" />
            <path d="M9 22 L11 12 H25 L27 22 Z" />
            <path d="M12 12 Q18 2 24 12 Z" />
            <path d="M18 0 v4" stroke={night ? "#3a3f5c" : "#c9a676"} strokeWidth="1.5" />
          </g>
          {PALMS.map(([x, h, flip], i) => (
            <Palm key={i} x={x} h={h} flip={flip} dark={night} />
          ))}
          <path d="M-40 352 H440 V372 H-40 Z" fill={night ? "#2c4a38" : "#8fc96b"} />
          <path d="M-40 356 H440" stroke={night ? "#355a43" : "#a9d97f"} strokeWidth="2" strokeDasharray="3 5" />
        </g>

        {/* ---------- near: compound wall, house with thinnai, neem tree ---------- */}
        <g className="v-near">
          {/* compound wall */}
          <path d="M-40 352 H250 V392 H-40 Z" fill="#efe2c8" />
          <path d="M-40 352 H250 V358 H-40 Z" fill="#b86a45" />
          {[-20, 30, 80, 130, 180].map((x) => (
            <rect key={x} x={x} y="366" width="22" height="16" rx="2" fill="#e4d3b2" />
          ))}

          {/* house */}
          <g>
            <path d="M232 300 H440 V470 H232 Z" fill="#f6ecd8" />
            <path d="M232 300 H440 V316 H232 Z" fill="#ead9b9" />
            {/* tiled roof */}
            <path d="M214 304 L268 236 H440 V304 Z" fill="#c4613a" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={`M${222 + i * 9} ${294 - i * 11.4} H440`} stroke="#a64d2c" strokeWidth="2.2" />
            ))}
            {Array.from({ length: 11 }, (_, i) => (
              <path key={i} d={`M${262 + i * 17} 240 L${222 + i * 19} 304`} stroke="#d77a52" strokeWidth="1.2" opacity=".55" />
            ))}
            <path d="M210 304 H440" stroke="#8f3f22" strokeWidth="5" strokeLinecap="round" />
            {/* door and window */}
            <path d="M318 352 H362 V448 H318 Z" fill="#7a4526" />
            <path d="M322 356 H340 V446 H322 Z M342 356 H358 V446 H342 Z" fill="#8d5331" />
            <circle cx="338" cy="402" r="2" fill="#e5b04a" />
            <path d="M314 348 H366 V354 H314 Z" fill="#5e321b" />
            <rect x="384" y="356" width="34" height="40" rx="3" fill={night ? "#ffcf6b" : "#5e3a24"} />
            {night ? <circle cx="401" cy="376" r="40" fill="url(#v-glow)" opacity=".7" /> : null}
            {[391, 401, 411].map((x) => (
              <path key={x} d={`M${x} 356 V396`} stroke="#3e2414" strokeWidth="2" />
            ))}
            {/* kumkum and turmeric at the threshold */}
            <path d="M316 448 H364 V452 H316 Z" fill="#e9a81f" />
            <circle cx="330" cy="450" r="1.6" fill="#c4122f" />
            <circle cx="350" cy="450" r="1.6" fill="#c4122f" />
            {/* thinnai: the raised seat along the front */}
            <path d="M232 430 H314 V470 H232 Z" fill="#efe0c1" />
            <path d="M226 424 H316 V434 H226 Z" fill="#e2cfa7" />
            <path d="M232 462 H314 V470 H232 Z" fill="#b5543a" />
            <path d="M366 430 H440 V470 H366 Z" fill="#efe0c1" />
            <path d="M366 424 H440 V434 H366 Z" fill="#e2cfa7" />
            <path d="M366 462 H440 V470 H366 Z" fill="#b5543a" />
            {/* wooden pillars */}
            {[248, 300, 378, 430].map((x) => (
              <g key={x}>
                <rect x={x - 4} y="306" width="8" height="120" fill="#7b4a2b" />
                <rect x={x - 7} y="306" width="14" height="6" fill="#5e3720" />
                <rect x={x - 7} y="418" width="14" height="7" rx="2" fill="#5e3720" />
              </g>
            ))}
            {/* jasmine creeper climbing the first pillar */}
            <path className="v-vine" d="M248 426 C236 400 260 380 246 356 C236 338 256 322 246 306" stroke="#3f8a45" strokeWidth="2.4" fill="none" />
            {JASMINE.map(([x, y], i) => (
              <g key={i}>
                <ellipse cx={x - 4} cy={y} rx="5" ry="3" fill="#4f9a4a" transform={`rotate(-30 ${x - 4} ${y})`} />
                <circle className="v-jasmine" cx={x + 3} cy={y - 2} r="2.4" fill="#fffdf4" style={{ animationDelay: `${i * 0.7}s` }} />
              </g>
            ))}
            {/* a lamp on the thinnai, lit in the evening */}
            <g transform="translate(296 418)">
              <path d="M-7 0 Q0 6 7 0 Z" fill="#c9773b" />
              {phase !== "day" ? (
                <>
                  <circle cy="-4" r="22" fill="url(#v-glow)" />
                  <path className="v-flame" d="M0 -1 C-3 -5 -1 -10 0 -13 C1 -10 3 -5 0 -1 Z" fill="#ffb020" />
                </>
              ) : null}
            </g>
          </g>

          {/* neem tree: trunk, a low branch, and a crown that sways in the breeze */}
          <g>
            <ellipse cx="78" cy="474" rx="70" ry="12" fill="url(#v-shade)" />
            <path d="M58 476 C66 420 60 360 74 300 C80 274 72 244 80 214 L96 216 C92 250 100 280 94 312 C88 370 96 420 104 476 Z" fill="#6b4a32" />
            <path d="M76 300 C70 330 66 380 70 470" stroke="#5a3d29" strokeWidth="3" fill="none" opacity=".6" />
            <path d="M90 288 C120 276 150 280 178 270" stroke="#6b4a32" strokeWidth="9" strokeLinecap="round" fill="none" />
            <path d="M84 250 C60 236 40 232 20 236" stroke="#6b4a32" strokeWidth="8" strokeLinecap="round" fill="none" />
            <g className="v-crown">
              {CROWN.map(([x, y, r, c], i) => (
                <circle key={i} cx={x} cy={y} r={r} fill={night ? NIGHT_LEAF[c] : LEAF[c]} />
              ))}
              {LEAFLETS.map(([x, y, a, c], i) => (
                <ellipse key={`l${i}`} cx={x} cy={y} rx="6" ry="2.6" transform={`rotate(${a} ${x} ${y})`} fill={night ? NIGHT_LEAF[c] : LEAF[c]} opacity=".9" />
              ))}
              {[[160, 262, 18], [182, 266, 13]].map(([x, y, r], i) => (
                <circle key={`b${i}`} cx={x} cy={y} r={r} fill={night ? NIGHT_LEAF[1] : LEAF[1]} />
              ))}
            </g>
          </g>
        </g>

        {/* ---------- the courtyard floor ---------- */}
        <g>
          <path d="M-40 470 H440 V640 H-40 Z" fill="url(#v-ground)" />
          <path d="M-40 470 H440" stroke="#c98a5a" strokeWidth="2" opacity=".5" />
          {/* broom marks on swept earth */}
          {SWEEP.map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} q18 -6 36 0`} stroke="#c98552" strokeWidth="1.4" fill="none" opacity=".35" />
          ))}
          {/* the morning kolam, flattened by the view */}
          <g transform="translate(200 528) scale(1 .42)" fill="none" stroke="#fffaf0" strokeWidth="3" strokeLinecap="round" opacity={night ? 0.55 : 0.95}>
            <circle r="88" strokeDasharray="1 10" />
            <path d="M0 -70 C40 -70 70 -40 70 0 C70 40 40 70 0 70 C-40 70 -70 40 -70 0 C-70 -40 -40 -70 0 -70 Z" />
            {[0, 45, 90, 135].map((a) => (
              <path key={a} transform={`rotate(${a})`} d="M0 -64 C26 -30 26 30 0 64 C-26 30 -26 -30 0 -64 Z" />
            ))}
            {DOTS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.4" fill="#fffaf0" stroke="none" />)}
          </g>
          {/* clay water pot and a seed bowl by the thinnai */}
          <g transform="translate(262 486)">
            <ellipse cx="0" cy="22" rx="20" ry="4" fill="#7a4a2a" opacity=".25" />
            <path d="M-16 4 C-22 18 -12 24 0 24 C12 24 22 18 16 4 C12 -4 -12 -4 -16 4 Z" fill="#b8643a" />
            <path d="M-8 -4 H8 V0 H-8 Z" fill="#9b4f2c" />
            <path d="M-14 8 C-4 12 4 12 14 8" stroke="#e7a776" strokeWidth="2" fill="none" />
          </g>
          {/* tufts of grass at the edges */}
          {GRASS.map(([x, y], i) => (
            <path key={i} className="v-grass" d={`M${x} ${y} q-3 -10 -6 -14 M${x} ${y} q0 -12 2 -18 M${x} ${y} q4 -8 8 -12`} stroke={night ? "#3e5a3a" : "#5a9a4a"} strokeWidth="2" fill="none" strokeLinecap="round" style={{ animationDelay: `${i * 0.4}s` }} />
          ))}
        </g>

        {/* ---------- night falls over everything ---------- */}
        {sky.tint ? <rect x="-40" y="-200" width="480" height="840" fill="#14193a" opacity={sky.tint} /> : null}
        {night ? (
          <>
            <rect x="384" y="356" width="34" height="40" rx="3" fill="#ffcf6b" opacity=".85" />
            <g transform="translate(296 418)">
              <circle cy="-4" r="26" fill="url(#v-glow)" />
              <path className="v-flame" d="M0 -1 C-3 -5 -1 -10 0 -13 C1 -10 3 -5 0 -1 Z" fill="#ffc23a" />
            </g>
            {FIREFLIES.map(([x, y], i) => (
              <circle key={i} className="v-firefly" cx={x} cy={y} r="2.2" fill="#fff3a0" style={{ animationDelay: `${i * 1.1}s` }} />
            ))}
          </>
        ) : null}

        {/* ---------- small life: a falling neem leaf, a butterfly ---------- */}
        <path className="v-leaf" d="M100 230 c4 -6 12 -6 14 0 c-4 6 -12 6 -14 0 Z" fill={night ? "#3b6a3f" : "#6bb35c"} />
        {day || phase === "dawn" ? (
          <g className="v-butterfly">
            <g className="v-wings">
              <path d="M0 0 C-10 -12 -16 -2 -10 4 C-14 10 -6 12 0 4 Z" fill="#f2a33a" />
              <path d="M0 0 C10 -12 16 -2 10 4 C14 10 6 12 0 4 Z" fill="#f2a33a" />
              <circle cx="-8" cy="-3" r="1.6" fill="#7a3d12" />
              <circle cx="8" cy="-3" r="1.6" fill="#7a3d12" />
            </g>
            <path d="M0 -4 V8" stroke="#3a2a1a" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        ) : null}
      </svg>
    </div>
  );
}

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#ffffff">
      <ellipse cx="40" cy="20" rx="40" ry="14" />
      <circle cx="26" cy="10" r="14" />
      <circle cx="50" cy="4" r="18" />
      <circle cx="70" cy="14" r="12" />
    </g>
  );
}

function Palm({ x, h, flip, dark }: { x: number; h: number; flip: boolean; dark: boolean }) {
  const trunk = dark ? "#2b3a35" : "#8a7a5a";
  const frond = dark ? "#23413a" : "#5f9e58";
  const top = 352 - h;
  return (
    <g transform={flip ? `translate(${x * 2} 0) scale(-1 1)` : undefined}>
      <path d={`M${x} 352 Q${x + 6} ${top + h / 2} ${x + 10} ${top}`} stroke={trunk} strokeWidth="3.5" fill="none" />
      {[-60, -25, 10, 40, 75, 120].map((a) => (
        <path key={a} d={`M${x + 10} ${top} q${Math.cos((a * Math.PI) / 180) * 14} ${-8 + Math.sin((a * Math.PI) / 180) * 6} ${Math.cos((a * Math.PI) / 180) * 26} ${6 + Math.sin((a * Math.PI) / 180) * 10}`} stroke={frond} strokeWidth="3" fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
}

const SUN: Record<Exclude<SkyPhase, "night">, [number, number]> = {
  dawn: [86, 286],
  day: [316, 92],
  dusk: [330, 270],
};
const STARS: [number, number, number][] = [
  [30, 40, 1.3], [80, 90, 1], [130, 30, 1.6], [190, 70, 1], [240, 24, 1.2], [270, 140, 1], [370, 40, 1.4],
  [350, 170, 1], [50, 170, 1.2], [110, 210, 0.9], [210, 180, 1.1], [20, 250, 1], [380, 230, 1], [160, 130, 1.3],
];
const PALMS: [number, number, boolean][] = [
  [10, 64, false], [36, 50, true], [196, 58, false], [222, 44, true], [376, 70, false],
];
const LEAF = ["#3f8a45", "#4f9a4a", "#64ad55", "#7cbd62"];
const NIGHT_LEAF = ["#1f3d2c", "#264733", "#2d523a", "#355c41"];
const CROWN: [number, number, number, number][] = [
  [86, 160, 52, 0], [40, 196, 38, 0], [136, 194, 40, 0], [66, 130, 34, 1], [112, 126, 34, 1], [20, 228, 26, 1],
  [150, 232, 28, 1], [88, 210, 40, 1], [52, 168, 28, 2], [124, 166, 30, 2], [92, 108, 24, 2], [30, 206, 18, 3],
  [146, 204, 18, 3], [76, 150, 16, 3], [108, 182, 18, 3], [64, 236, 22, 2], [118, 240, 22, 2],
];
const JASMINE: [number, number][] = [[252, 412], [242, 392], [256, 372], [240, 350], [252, 330], [244, 312]];
const SWEEP: [number, number][] = [
  [20, 500], [110, 490], [300, 506], [340, 560], [30, 580], [130, 590], [250, 586], [360, 520],
];
const DOTS: [number, number][] = [
  [0, 0], [0, -36], [36, 0], [0, 36], [-36, 0], [26, -26], [26, 26], [-26, 26], [-26, -26],
];
const GRASS: [number, number][] = [[14, 482], [48, 476], [150, 478], [210, 480], [380, 484], [16, 598], [392, 596]];
const FIREFLIES: [number, number][] = [[60, 300], [140, 250], [190, 420], [30, 410], [350, 500], [110, 440]];
// Little neem leaves scattered over the crown so it reads as foliage, not balls.
const LEAFLETS: [number, number, number, number][] = Array.from({ length: 70 }, (_, i) => {
  const [cx, cy, r] = CROWN[i % CROWN.length];
  const t = i * 2.399; // golden angle keeps them spread out
  const d = r * (0.35 + ((i * 37) % 60) / 100);
  return [Math.round(cx + Math.cos(t) * d), Math.round(cy + Math.sin(t) * d), (i * 47) % 180, i % 2 === 0 ? 3 : 2];
});
