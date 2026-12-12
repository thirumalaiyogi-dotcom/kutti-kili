/**
 * Kutti Kili: an original, flat illustration of a small green parrot.
 * Pure SVG so it stays sharp and tiny (no image download).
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
          <path d="M86 160 C72 188 60 204 44 214 C62 212 84 198 100 172 Z" fill="var(--kili-dark)" />
          <path d="M96 166 C92 192 86 206 80 216 C94 208 106 192 110 172 Z" fill="var(--kili-mid)" />
        </g>

        {/* legs (behind the body, so a step looks natural) */}
        <g className="k-leg k-leg-l">
          <path d="M88 178 L88 186 M88 184 l-6 12 M88 184 l2 12" stroke="var(--kili-feet)" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g className="k-leg k-leg-r">
          <path d="M114 178 L114 186 M114 184 l-2 12 M114 184 l6 12" stroke="var(--kili-feet)" strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* far wing, only seen in flight */}
        <path
          className="k-wing-far"
          d="M112 100 C130 70 160 58 178 62 C166 80 146 100 122 112 Z"
          fill="var(--kili-dark)"
        />

        <g className="k-body">
          <path
            d="M100 50 C140 50 160 84 158 122 C156 160 132 186 100 186 C66 186 44 160 44 124 C44 84 64 50 100 50 Z"
            fill="var(--kili-body)"
          />
          {/* belly */}
          <path
            d="M112 104 C138 108 148 134 142 156 C136 174 120 182 106 180 C92 176 86 158 90 138 C94 118 100 104 112 104 Z"
            fill="var(--kili-belly)"
          />
          {wear.body ? <BodyWear itemKey={wear.body} /> : null}
          {neck ? <Garland itemKey={neck} /> : null}
        </g>

        {/* near wing */}
        <g className="k-wing">
          <path
            d="M60 108 C52 136 62 166 92 178 C84 156 82 132 90 110 C82 100 68 100 60 108 Z"
            fill="var(--kili-dark)"
          />
          <path d="M66 120 C64 140 72 158 86 168" stroke="var(--kili-turmeric)" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".9" />
        </g>

        <g className="k-head">
          {/* soft light on the head */}
          <ellipse cx="84" cy="76" rx="18" ry="11" fill="#fff" opacity=".12" transform="rotate(-25 84 76)" />
          {/* head tuft */}
          <path className="k-tuft" d="M96 54 C90 42 96 32 106 30 C104 40 108 46 114 52 Z" fill="var(--kili-mid)" />
          {/* cheek */}
          <ellipse className="k-cheek" cx="121" cy="111" rx="6.5" ry="4" fill="var(--kili-turmeric)" opacity=".6" />

          {/* eye: open, and a closed one for sleep */}
          <g className="k-eye">
            <circle cx="118" cy="92" r="10" fill="var(--kili-eyering)" />
            <circle className="k-pupil" cx="118" cy="92" r="6.5" fill="#1B2420" />
            <circle cx="120.5" cy="89.5" r="2.2" fill="#fff" />
          </g>
          <path className="k-eye-shut" d="M109 93 Q118 100 127 93" stroke="#1B2420" strokeWidth="3" strokeLinecap="round" fill="none" />

          {/* beak: lower mandible, then the hooked upper one over it */}
          <path className="k-jaw" d="M133 104 C140 103 146 107 147 113 C145 118 139 119 134 113 Z" fill="var(--kili-beak-dark)" />
          <path d="M130 90 C144 83 160 90 161 105 C161 113 157 119 151 122 C152 114 148 106 140 104 C136 103 133 104 130 105 Z" fill="var(--kili-beak)" />

          {wear.eyes === "glasses" ? <Glasses /> : null}
          {wear.head === "pottu" ? <circle cx="128" cy="78" r="3.4" fill="var(--kumkum)" /> : null}
          {festival === "flower" ? <Flower /> : null}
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
