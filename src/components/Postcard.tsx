/**
 * Original flat illustrations of Tamil Nadu places for Kili's postcards.
 * Each scene is a few soft shapes on a 320x200 canvas.
 */
type Scene = { sky: [string, string]; draw: () => React.ReactNode };

const sea = (y: number, c1: string, c2: string) => (
  <>
    <rect x="0" y={y} width="320" height={200 - y} fill={c1} />
    <path d={`M0 ${y + 14} q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0`} stroke={c2} strokeWidth="3" fill="none" opacity=".6" />
    <path d={`M0 ${y + 32} q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0`} stroke={c2} strokeWidth="3" fill="none" opacity=".4" />
  </>
);

const tier = (cx: number, y: number, w: number, h: number, fill: string) => (
  <path d={`M${cx - w / 2} ${y + h} L${cx - w / 2 + 6} ${y} L${cx + w / 2 - 6} ${y} L${cx + w / 2} ${y + h} Z`} fill={fill} />
);

const SCENES: Record<string, Scene> = {
  marina: {
    sky: ["#ffd9a8", "#fff3e0"],
    draw: () => (
      <>
        <circle cx="250" cy="70" r="26" fill="#ffb44c" />
        {sea(112, "#4aa3c7", "#e8f7ff")}
        <path d="M0 160 Q160 140 320 165 L320 200 L0 200 Z" fill="#f0d7a2" />
        {/* lighthouse */}
        <path d="M60 70 L76 70 L82 150 L54 150 Z" fill="#fff" />
        {[84, 108, 132].map((y) => <path key={y} d={`M${56 + (y - 70) * 0.04} ${y} L${80 - (y - 70) * 0.04 + 2} ${y} L${81} ${y + 10} L${55} ${y + 10} Z`} fill="#d9473b" />)}
        <rect x="58" y="58" width="20" height="12" rx="2" fill="#2f3a33" />
        <path d="M54 58 L68 46 L82 58 Z" fill="#d9473b" />
      </>
    ),
  },
  madurai: {
    sky: ["#9fd3ff", "#eaf6ff"],
    draw: () => (
      <>
        <rect x="0" y="160" width="320" height="40" fill="#e8d3a8" />
        {/* gopuram */}
        {tier(160, 140, 120, 22, "#e9a81f")}
        {tier(160, 118, 102, 22, "#f2c14e")}
        {tier(160, 96, 84, 22, "#d9473b")}
        {tier(160, 74, 66, 22, "#2f8a4d")}
        {tier(160, 52, 48, 22, "#4aa3c7")}
        <rect x="128" y="40" width="64" height="12" rx="6" fill="#e9a81f" />
        {[136, 152, 168, 184].map((x) => <circle key={x} cx={x} cy="36" r="4" fill="#c9861a" />)}
        <path d="M148 162 L148 144 Q160 132 172 144 L172 162 Z" fill="#7a4b20" />
        {/* jasmine strings */}
        <path d="M20 168 q12 8 24 0 t24 0" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 7" fill="none" />
        <path d="M252 168 q12 8 24 0 t24 0" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 7" fill="none" />
      </>
    ),
  },
  thanjavur: {
    sky: ["#ffcf9e", "#fff1e2"],
    draw: () => (
      <>
        <rect x="0" y="156" width="320" height="44" fill="#d8b98a" />
        {/* vimana */}
        <path d="M110 156 L130 60 L190 60 L210 156 Z" fill="#c98f55" />
        {[76, 92, 108, 124, 140].map((y) => <rect key={y} x={110 + (156 - y) * 0.2} y={y} width={100 - (156 - y) * 0.4} height="3" fill="#a8723f" />)}
        <path d="M134 60 Q160 26 186 60 Z" fill="#b97d44" />
        <rect x="157" y="18" width="6" height="14" fill="#e9a81f" />
        <rect x="40" y="124" width="60" height="32" fill="#c98f55" />
        <rect x="220" y="124" width="60" height="32" fill="#c98f55" />
        <circle cx="70" cy="60" r="18" fill="#ffb44c" opacity=".9" />
      </>
    ),
  },
  kodaikanal: {
    sky: ["#bfe3f2", "#f2fbff"],
    draw: () => (
      <>
        <path d="M0 120 L70 60 L130 110 L200 50 L320 120 L320 200 L0 200 Z" fill="#7fbf8a" />
        <path d="M0 150 L90 100 L170 140 L250 95 L320 140 L320 200 L0 200 Z" fill="#3e9e5a" />
        <ellipse cx="160" cy="170" rx="110" ry="18" fill="#7cc3df" />
        <ellipse cx="200" cy="44" rx="34" ry="12" fill="#fff" />
        <ellipse cx="225" cy="38" rx="22" ry="10" fill="#fff" />
        {[40, 60, 270, 290].map((x) => <path key={x} d={`M${x} 160 L${x + 8} 128 L${x + 16} 160 Z`} fill="#2b6e3e" />)}
      </>
    ),
  },
  rameswaram: {
    sky: ["#a8dcf0", "#eefaff"],
    draw: () => (
      <>
        {sea(110, "#2f8fb8", "#d6f2ff")}
        <rect x="0" y="96" width="320" height="8" fill="#9aa3a0" />
        {[20, 70, 120, 170, 220, 270].map((x) => <path key={x} d={`M${x} 104 L${x + 6} 104 L${x + 6} 130 L${x} 130 Z`} fill="#7d8784" />)}
        <path d="M150 96 L150 80 L210 80 L210 96" stroke="#d9473b" strokeWidth="4" fill="none" />
        <path d="M60 150 q10 -10 20 0 l-4 6 h-12 z" fill="#e9a81f" />
        <path d="M70 136 v14" stroke="#7a4b20" strokeWidth="2" />
        <path d="M70 136 l12 10 h-12 z" fill="#fff" />
      </>
    ),
  },
  kanyakumari: {
    sky: ["#ff9f7a", "#ffe3b3"],
    draw: () => (
      <>
        <circle cx="160" cy="118" r="42" fill="#ffcf5c" />
        {sea(118, "#3d7fb0", "#ffe3b3")}
        <path d="M200 150 Q230 128 262 150 Z" fill="#6b5a4a" />
        <rect x="222" y="118" width="18" height="22" fill="#efe2cc" />
        <path d="M218 118 L231 106 L244 118 Z" fill="#c98f55" />
        <path d="M40 150 Q60 140 80 150 Z" fill="#6b5a4a" />
      </>
    ),
  },
  pichavaram: {
    sky: ["#c7ead1", "#f4fff6"],
    draw: () => (
      <>
        <rect x="0" y="120" width="320" height="80" fill="#5fae9e" />
        {[10, 60, 230, 280].map((x) => (
          <g key={x}>
            <ellipse cx={x + 20} cy="88" rx="34" ry="26" fill="#2e7d47" />
            {[0, 10, 20, 30, 40].map((d) => <path key={d} d={`M${x + 20} 104 Q${x + d} 116 ${x + d - 2} 128`} stroke="#5b3f25" strokeWidth="2.5" fill="none" />)}
          </g>
        ))}
        <path d="M120 156 L210 156 L196 170 L134 170 Z" fill="#8a5a33" />
        <path d="M150 156 L150 134" stroke="#5b3f25" strokeWidth="2.5" />
        <path d="M150 134 L172 150 L150 150 Z" fill="#fff6e0" />
        <path d="M60 182 q20 -6 40 0 M200 186 q20 -6 40 0" stroke="#d6f2ff" strokeWidth="3" fill="none" opacity=".6" />
      </>
    ),
  },
  vayal: {
    sky: ["#bfe6ff", "#fff8e6"],
    draw: () => (
      <>
        <circle cx="60" cy="56" r="22" fill="#ffcf5c" />
        <rect x="0" y="110" width="320" height="90" fill="#8fd16a" />
        {[122, 138, 156, 176].map((y, i) => (
          <path key={y} d={`M0 ${y} Q160 ${y - 8} 320 ${y}`} stroke={i % 2 ? "#5fae4a" : "#a8e07e"} strokeWidth="8" fill="none" />
        ))}
        {/* coconut tree */}
        <path d="M250 112 Q244 80 252 46" stroke="#8a5a33" strokeWidth="6" fill="none" strokeLinecap="round" />
        {[-60, -20, 20, 60, 100].map((a) => (
          <path key={a} d="M252 46 q24 -6 40 10" stroke="#2e7d47" strokeWidth="6" fill="none" strokeLinecap="round" transform={`rotate(${a} 252 46)`} />
        ))}
        <path d="M150 112 L150 92 L186 92 L186 112 Z" fill="#f3e2c0" />
        <path d="M144 94 L168 74 L192 94 Z" fill="#c98f55" />
      </>
    ),
  },
  mamallapuram: {
    sky: ["#ffd3b0", "#fff4ea"],
    draw: () => (
      <>
        {sea(130, "#4aa3c7", "#e8f7ff")}
        <path d="M0 150 L320 150 L320 200 L0 200 Z" fill="#e9d3a5" />
        {tier(120, 118, 70, 32, "#b38a64")}
        {tier(120, 92, 50, 26, "#a27a55")}
        {tier(120, 70, 30, 22, "#906a48")}
        <circle cx="120" cy="66" r="6" fill="#906a48" />
        {tier(196, 128, 44, 22, "#b38a64")}
        {tier(196, 110, 28, 18, "#a27a55")}
        <circle cx="196" cy="106" r="4" fill="#906a48" />
      </>
    ),
  },
  nilgiris: {
    sky: ["#d6ecf6", "#f8fdff"],
    draw: () => (
      <>
        <path d="M0 100 L80 50 L160 90 L240 40 L320 90 L320 200 L0 200 Z" fill="#9cc9a6" />
        {[110, 128, 146, 164, 182].map((y, i) => (
          <path key={y} d={`M0 ${y} Q80 ${y - 18} 160 ${y} T320 ${y}`} stroke={i % 2 ? "#2e7d47" : "#47a663"} strokeWidth="10" fill="none" strokeLinecap="round" />
        ))}
        <rect x="196" y="74" width="34" height="16" rx="3" fill="#2f5aa8" />
        <rect x="232" y="76" width="30" height="14" rx="3" fill="#d9473b" />
        <rect x="202" y="78" width="8" height="6" fill="#fff" />
        <rect x="214" y="78" width="8" height="6" fill="#fff" />
      </>
    ),
  },
};

export function PlaceScene({ placeKey, className = "" }: { placeKey: string; className?: string }) {
  const sc = SCENES[placeKey] ?? SCENES.marina;
  const id = `sky-${placeKey}`;
  return (
    <svg viewBox="0 0 320 200" className={`block w-full ${className}`} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sc.sky[0]} />
          <stop offset="1" stopColor={sc.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#${id})`} />
      {sc.draw()}
    </svg>
  );
}

/** A postcard: scene + place name + a little stamp. */
export function Postcard({ placeKey, name, locked = false }: { placeKey: string; name: string; locked?: boolean }) {
  return (
    <figure className="overflow-hidden rounded-2xl border-4 border-[#fffaf0] bg-[#fffaf0] shadow-[0_6px_18px_-10px_rgba(0,0,0,.4)]">
      <div className={`relative ${locked ? "grayscale opacity-30" : ""}`}>
        <PlaceScene placeKey={placeKey} />
        {!locked ? (
          <span className="absolute right-2 top-2 rounded-sm border-2 border-dashed border-[#d9473b]/70 bg-[#fffaf0] px-1.5 py-0.5 text-[10px] font-bold text-[#d9473b]">
            🦜 TN
          </span>
        ) : null}
      </div>
      <figcaption className="px-2 py-1.5 text-center text-sm font-semibold text-[#1d2a22]">{name}</figcaption>
    </figure>
  );
}
