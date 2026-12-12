/**
 * Kutti Kili: our own painted parakeet, cut into parts (head, body, wings, tail, legs)
 * so each part can move. The paintings live in /public/kili.
 */
import { itemByKey } from "@/lib/shop";

export type Wear = Partial<Record<"neck" | "body" | "eyes" | "head", string>>;
export type FestivalLook = "star" | "sugarcane" | "lamp" | "crescent" | "jasmine" | "flower";

export type KiliAction = "idle" | "still" | "hop" | "walk" | "peck" | "fly" | "sleep" | "look";

type Props = {
  /** shop items Kili is wearing, by slot */
  wear?: Wear;
  /** a festival accessory for the week */
  festival?: FestivalLook | null;
  size?: number;
  className?: string;
  /** "idle" bobs gently and blinks; "still" is static (for share cards); "happy" hops. */
  mode?: "idle" | "still" | "happy";
  /** What Kili is doing right now. Wins over `mode`. Every part (head, wing, tail, legs) moves on its own. */
  action?: KiliAction;
  title?: string;
};

/**
 * Kili is drawn as a small rig: body, head, wing, tail and two legs are separate groups,
 * so CSS can breathe, blink, tilt the head, walk, peck, flap and sleep (see globals.css, "Kili rig").
 */
export function Kili({ size = 180, className = "", mode = "idle", action, title, wear = {}, festival = null }: Props) {
  const neck = wear.neck ?? (festival === "jasmine" ? "jasmine" : undefined);
  const act: KiliAction = action ?? (mode === "still" ? "still" : mode === "happy" ? "hop" : "idle");
  return (
    <svg
      viewBox="0 0 200 220"
      width={size}
      height={(size * 220) / 200}
      className={`kili kili-${act} ${className}`}
      role="img"
      data-kili=""
      data-action={act}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      overflow="visible"
    >
      {title ? <title>{title}</title> : null}
      {/* soft ground shadow */}
      <ellipse className="k-shadow" cx="100" cy="206" rx="46" ry="7" fill="var(--kili-shadow)" />

      {festival === "sugarcane" ? <Sugarcane /> : null}

      <g className="k-all">
        {/* tail feathers */}
        <g className="k-tail">
          <Part n="tail" x={62} y={150} w={34} h={62} rotate="rotate(50 79 152)" />
        </g>

        {/* legs (behind the body, so a step looks natural) */}
        <g className="k-leg k-leg-l">
          <Part n="leg-l" x={70} y={184} w={30} h={21} />
        </g>
        <g className="k-leg k-leg-r">
          <Part n="leg-r" x={94} y={184} w={30} h={21} />
        </g>

        {/* far wing, only seen in flight */}
        <g className="k-wing-far">
          <Part n="wing-far" x={70} y={30} w={100} h={78} />
        </g>

        <g className="k-body">
          <Part n="body" x={50} y={100} w={102} h={94} />
          <g transform="translate(2 16)">{wear.body ? <BodyWear itemKey={wear.body} /> : null}</g>
        </g>

        {/* near wing: folded at rest, spread open in flight */}
        <g className="k-wing">
          <g className="k-wing-folded">
            <Part n="wing" x={66} y={108} w={50} h={84} rotate="rotate(18 100 110)" />
          </g>
          <g className="k-wing-open">
            <Part n="wing-open" x={22} y={40} w={100} h={96} />
          </g>
        </g>

        <g className="k-head">
          <g className="k-eye">
            <Part n="head" x={60} y={22} w={104} h={100} />
          </g>
          <g className="k-eye-shut">
            <Part n="head-shut" x={60} y={22} w={104} h={100} />
          </g>
          {neck ? <g transform="translate(4 2)"><Garland itemKey={neck} /></g> : null}
          <g transform="translate(14 -24)">
            {wear.eyes === "glasses" ? <Glasses /> : null}
            {wear.head === "pottu" ? <circle cx="128" cy="78" r="3.4" fill="var(--kumkum)" /> : null}
            {festival === "flower" ? <Flower /> : null}
          </g>
        </g>
      </g>

      {festival === "star" ? <Star /> : null}
      {festival === "crescent" ? <Crescent /> : null}
      {festival === "lamp" ? <Agal x={52} y={196} /> : null}

      {act === "sleep" ? (
        <g className="k-zzz" fill="var(--ink)" opacity=".75" fontWeight="700" fontFamily="var(--font-latin), sans-serif">
          <text x="146" y="62" fontSize="24">z</text>
          <text x="164" y="42" fontSize="19">z</text>
          <text x="178" y="24" fontSize="15">z</text>
        </g>
      ) : null}
    </svg>
  );
}

function BodyWear({ itemKey }: { itemKey: string }) {
  if (itemKey === "angavastram") {
    return (
      <g>
        <path d="M60 104 C90 112 122 140 148 150 L142 164 C112 152 84 128 56 118 Z" fill="#fffaf0" />
        <path d="M60 104 C90 112 122 140 148 150 M56 118 C84 128 112 152 142 164" stroke="#d9a53a" strokeWidth="3.5" fill="none" />
      </g>
    );
  }
  const color = itemByKey(itemKey)?.color ?? "#a3203a";
  return (
    <g>
      <path d="M50 150 C72 160 128 160 154 148 L160 178 C132 192 70 192 44 178 Z" fill={color} />
      <path d="M46 176 C72 189 130 189 158 176" stroke="#efc04f" strokeWidth="6" fill="none" />
      <path d="M48 168 C74 180 128 180 156 166" stroke="#efc04f" strokeWidth="1.5" strokeDasharray="2 5" fill="none" />
    </g>
  );
}

function Garland({ itemKey }: { itemKey: string }) {
  const color = itemKey === "rose" ? "#d6334f" : "#fffdf5";
  const pts = Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    // quadratic curve M70 112 Q104 146 138 124
    const x = (1 - t) ** 2 * 70 + 2 * (1 - t) * t * 104 + t ** 2 * 138;
    const y = (1 - t) ** 2 * 112 + 2 * (1 - t) * t * 146 + t ** 2 * 124;
    return [x, y];
  });
  return (
    <g>
      <path d="M70 112 Q104 146 138 124" stroke="#2e7d47" strokeWidth="2" fill="none" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4.6" fill={color} stroke={itemKey === "rose" ? "#9e1f36" : "#e6dcc0"} strokeWidth="1" />
      ))}
      <circle cx="104" cy="138" r="5" fill="#efb02b" />
    </g>
  );
}

function Glasses() {
  return (
    <g>
      <path d="M96 88 L106 89" stroke="#1b2420" strokeWidth="3" strokeLinecap="round" />
      <rect x="105" y="82" width="27" height="19" rx="7" fill="#1b2420" />
      <path d="M110 86 l8 0" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
    </g>
  );
}

function Flower() {
  return (
    <g transform="translate(112 40)">
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-6" rx="4" ry="6" fill="#f07ca0" transform={`rotate(${a})`} />
      ))}
      <circle r="3.5" fill="#efb02b" />
    </g>
  );
}

function Star() {
  return (
    <path
      d="M150 12 l4.7 9.6 10.6 1.5 -7.7 7.4 1.8 10.5 -9.4 -5 -9.4 5 1.8 -10.5 -7.7 -7.4 10.6 -1.5 Z"
      fill="#f5c542"
      stroke="#d9a53a"
      strokeWidth="1.5"
    />
  );
}

function Crescent() {
  return <path d="M160 10 a16 16 0 1 0 12 26 a12 12 0 1 1 -12 -26 Z" fill="#f5c542" />;
}

export function Agal({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-12 -4 Q0 8 12 -4 Z" fill="#c9773b" />
      <path d="M0 -6 C-4 -12 -2 -18 0 -22 C2 -18 4 -12 0 -6 Z" fill="#ffb020" />
      <path d="M0 -8 C-1.6 -11 -1 -14 0 -16 C1 -14 1.6 -11 0 -8 Z" fill="#fff3c2" />
    </g>
  );
}

function Sugarcane() {
  return (
    <g>
      <path d="M34 200 L64 40" stroke="#6b3b5c" strokeWidth="7" strokeLinecap="round" />
      {[70, 100, 130, 160].map((y) => (
        <path key={y} d={`M${34 + (200 - y) * 0.19 - 4} ${y} l8 1.5`} stroke="#d9c7a0" strokeWidth="2" />
      ))}
      <path d="M64 40 q-14 -14 -26 -10 M64 40 q4 -18 18 -22 M64 40 q16 -4 24 8" stroke="#3e9e5a" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** One painted part of Kili. */
function Part({ n, x, y, w, h, rotate }: { n: string; x: number; y: number; w: number; h: number; rotate?: string }) {
  return <image href={`/kili/${n}.webp`} x={x} y={y} width={w} height={h} transform={rotate} preserveAspectRatio="none" />;
}
