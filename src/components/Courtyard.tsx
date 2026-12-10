import type { Decor } from "@/lib/festivals";
import type { Slot } from "@/lib/shop";
import { Agal } from "./Kili";

/**
 * Things in Kili's courtyard: shop items the user placed, plus the
 * decorations of the festival week. Drawn around a 360x170 stage.
 */
export function CourtyardItems({ wearing }: { wearing: Partial<Record<Slot, string>> }) {
  return (
    <>
      {wearing.back === "swing" ? (
        <svg className="pointer-events-none absolute left-1/2 top-[-34px] h-[210px] w-[190px] -translate-x-1/2" viewBox="0 0 190 210" aria-hidden="true">
          <path d="M10 6 H180" stroke="#8a5a33" strokeWidth="8" strokeLinecap="round" />
          <path d="M40 6 V182 M150 6 V182" stroke="#b98a55" strokeWidth="3" />
          <rect x="30" y="182" width="130" height="10" rx="4" fill="#8a5a33" />
        </svg>
      ) : null}
      {wearing.ground ? (
        <svg className="pointer-events-none absolute bottom-[-6px] left-1/2 h-[46px] w-[230px] -translate-x-1/2" viewBox="0 0 230 46" aria-hidden="true">
          <ellipse cx="115" cy="23" rx="110" ry="20" fill="none" stroke={wearing.ground === "kolam-color" ? "#d9473b" : "#fffdf5"} strokeWidth="3" />
          <ellipse cx="115" cy="23" rx="80" ry="13" fill="none" stroke={wearing.ground === "kolam-color" ? "#2f8fb8" : "#fffdf5"} strokeWidth="3" strokeDasharray="1 8" strokeLinecap="round" />
          {[-90, -60, -30, 0, 30, 60, 90].map((dx) => (
            <path key={dx} d={`M${115 + dx} 8 q6 15 0 30`} stroke={wearing.ground === "kolam-color" ? "#e9a81f" : "#fffdf5"} strokeWidth="2.5" fill="none" />
          ))}
        </svg>
      ) : null}
      {wearing.left === "lamp" ? (
        <svg className="pointer-events-none absolute bottom-0 left-[6%] h-[110px] w-[44px]" viewBox="0 0 44 110" aria-hidden="true">
          <path d="M22 30 V96" stroke="#c99a2e" strokeWidth="6" />
          <ellipse cx="22" cy="100" rx="18" ry="7" fill="#c99a2e" />
          <path d="M6 30 Q22 44 38 30 Z" fill="#d9ab3b" />
          <circle cx="22" cy="60" r="5" fill="#d9ab3b" />
          <path d="M22 26 C18 20 20 12 22 6 C24 12 26 20 22 26 Z" fill="#ffb020" />
          <path d="M22 14 l0 -10" stroke="#c99a2e" strokeWidth="3" />
        </svg>
      ) : null}
      {wearing.right === "tulsi" ? (
        <svg className="pointer-events-none absolute bottom-0 right-[5%] h-[100px] w-[64px]" viewBox="0 0 64 100" aria-hidden="true">
          {[[-20, 0], [0, -6], [20, 0], [-10, 8], [10, 8]].map(([dx, dy], i) => (
            <ellipse key={i} cx={32 + dx * 0.8} cy={26 + dy} rx="9" ry="6" fill="#3e9e5a" transform={`rotate(${dx} ${32 + dx * 0.8} ${26 + dy})`} />
          ))}
          <path d="M32 40 V30" stroke="#2e7d47" strokeWidth="3" />
          <path d="M10 40 H54 L50 96 H14 Z" fill="#e8d3a8" />
          <path d="M10 40 H54 V48 H10 Z" fill="#c4122f" opacity=".75" />
          <path d="M24 62 h16 M32 56 v14" stroke="#c4122f" strokeWidth="2.5" opacity=".6" />
        </svg>
      ) : null}
      {wearing.side === "coffee" ? (
        <svg className="pointer-events-none absolute bottom-1 left-[calc(50%+58px)] h-[40px] w-[40px]" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M4 30 H36 L32 38 H8 Z" fill="#b8b8b8" />
          <path d="M12 8 H28 L26 32 H14 Z" fill="#d6d6d6" />
          <path d="M12 8 H28" stroke="#a0a0a0" strokeWidth="2" />
          <path d="M17 6 q-3 -4 0 -6 M23 6 q-3 -4 0 -6" stroke="#bbb" strokeWidth="1.5" fill="none" />
        </svg>
      ) : null}
    </>
  );
}

export function FestivalDecor({ decor }: { decor: Decor }) {
  return (
    <>
      {decor === "thoranam" || decor === "pongal" || decor === "modak" || decor === "flowers" ? <Thoranam /> : null}
      {decor === "star" ? (
        <svg className="pointer-events-none absolute left-[8%] top-0 h-[90px] w-[50px]" viewBox="0 0 50 90" aria-hidden="true">
          <path d="M25 0 V30" stroke="#8a5a33" strokeWidth="1.5" />
          <path d="M25 30 l7 14 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2 Z" fill="#f5c542" stroke="#d9a53a" strokeWidth="1.5" />
        </svg>
      ) : null}
      {decor === "crescent" ? (
        <svg className="pointer-events-none absolute right-[24%] top-0 h-[96px] w-[46px]" viewBox="0 0 46 96" aria-hidden="true">
          <path d="M23 0 V34" stroke="#8a5a33" strokeWidth="1.5" />
          <path d="M14 34 H32 L36 44 V70 L32 80 H14 L10 70 V44 Z" fill="#2f8a4d" />
          <rect x="15" y="46" width="16" height="22" rx="3" fill="#ffd36b" />
          <path d="M18 86 a8 8 0 1 0 8 -8 a6 6 0 1 1 -8 8 Z" fill="#f5c542" />
        </svg>
      ) : null}
      {decor === "lamps" ? (
        <svg className="pointer-events-none absolute bottom-0 left-0 h-[30px] w-full" viewBox="0 0 360 30" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          {[30, 80, 280, 330].map((x) => <Agal key={x} x={x} y={28} s={1.1} />)}
        </svg>
      ) : null}
      {decor === "pongal" ? (
        <svg className="pointer-events-none absolute bottom-1 left-0 h-[66px] w-[54px]" viewBox="0 0 80 90" aria-hidden="true">
          <path d="M8 88 L20 10 M72 88 L60 10" stroke="#6b3b5c" strokeWidth="5" strokeLinecap="round" />
          <path d="M20 10 q-10 -8 -16 -4 M60 10 q10 -8 16 -4" stroke="#3e9e5a" strokeWidth="3" fill="none" />
          <ellipse cx="40" cy="70" rx="24" ry="18" fill="#c9773b" />
          <path d="M22 56 Q40 40 58 56 Q50 50 40 52 Q30 50 22 56 Z" fill="#fffaf0" />
          <circle cx="32" cy="50" r="4" fill="#fffaf0" />
          <circle cx="46" cy="47" r="5" fill="#fffaf0" />
          <path d="M18 62 q22 8 44 0" stroke="#e9a81f" strokeWidth="3" fill="none" />
        </svg>
      ) : null}
      {decor === "modak" ? (
        <svg className="pointer-events-none absolute bottom-0 right-[5%] h-[50px] w-[80px]" viewBox="0 0 80 50" aria-hidden="true">
          <ellipse cx="40" cy="42" rx="36" ry="7" fill="#7cb342" />
          {[22, 40, 58, 31, 49].map((x, i) => (
            <path key={i} d={`M${x} ${i < 3 ? 40 : 30} q-8 0 -8 -6 q2 -8 8 -14 q6 6 8 14 q0 6 -8 6 Z`} fill="#fff6dd" stroke="#e6d3a8" />
          ))}
        </svg>
      ) : null}
      {decor === "flowers" ? (
        <svg className="pointer-events-none absolute bottom-0 left-0 h-[24px] w-full" viewBox="0 0 360 24" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          {[20, 50, 90, 270, 310, 340].map((x, i) => (
            <circle key={x} cx={x} cy={14 + (i % 2) * 4} r="5" fill={i % 2 ? "#f07ca0" : "#efb02b"} />
          ))}
        </svg>
      ) : null}
    </>
  );
}

function Thoranam() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 top-0 h-[34px] w-full" viewBox="0 0 360 34" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 4 Q180 14 360 4" stroke="#8a5a33" strokeWidth="2" fill="none" />
      {Array.from({ length: 15 }, (_, i) => {
        const x = 12 + i * 24.5;
        const y = 4 + Math.sin((i / 14) * Math.PI) * 9;
        return <path key={i} d={`M${x} ${y} q-6 10 0 22 q6 -12 0 -22 Z`} fill={i % 3 === 1 ? "#efb02b" : "#3e9e5a"} />;
      })}
    </svg>
  );
}
