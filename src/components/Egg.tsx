type Props = {
  size?: number;
  /** old API: one crack */
  cracked?: boolean;
  /** how far the cracks have spread, 0 to 3 */
  crack?: number;
  /** the shell breaks open: the top flies off, shards scatter */
  split?: boolean;
  className?: string;
};

const SHELL = "M100 24 C140 24 164 92 164 132 C164 172 136 200 100 200 C64 200 36 172 36 132 C36 92 60 24 100 24 Z";
// the jagged line where the egg opens
const SEAM = "M36 104 L52 96 L66 108 L80 92 L96 108 L110 92 L124 106 L138 94 L152 104 L166 100";
const TOP_CLIP = `${SEAM} L166 0 L36 0 Z`;
const BOTTOM_CLIP = `${SEAM} L166 220 L36 220 Z`;

const CRACKS = [
  "M100 108 L92 96 L100 86 L94 74",
  "M100 108 L112 98 L106 86 M66 108 L58 96 L64 84",
  "M36 104 L52 96 L66 108 L80 92 L96 108 L110 92 L124 106 L138 94 L152 104 L166 100",
];

// shards: [dx, dy, rotate]
const SHARDS: [number, number, number][] = [
  [-90, -70, -140], [80, -90, 160], [-110, 10, -90], [105, -10, 120], [-40, -120, 60], [50, -130, -80],
];

function Decor() {
  return (
    <>
      <path
        d="M42 120 L56 108 L70 120 L84 108 L98 120 L112 108 L126 120 L140 108 L154 120 L160 116"
        stroke="var(--kili-turmeric)"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      {[
        [70, 146], [100, 146], [130, 146],
        [85, 166], [115, 166],
        [100, 184],
        [85, 80], [115, 80], [100, 60],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" fill="var(--kili-body)" opacity=".7" />
      ))}
    </>
  );
}

/** An original egg: off-white with a turmeric band and kolam dots. It cracks bit by bit and breaks open. */
export function Egg({ size = 170, cracked = false, crack, split = false, className = "" }: Props) {
  const level = crack ?? (cracked ? 3 : 0);
  return (
    <svg viewBox="0 0 200 220" width={size} height={(size * 220) / 200} className={`egg ${className}`} aria-hidden="true" overflow="visible">
      <defs>
        <clipPath id="egg-top-clip"><path d={TOP_CLIP} /></clipPath>
        <clipPath id="egg-bottom-clip"><path d={BOTTOM_CLIP} /></clipPath>
      </defs>
      <ellipse cx="100" cy="206" rx="46" ry="7" fill="var(--kili-shadow)" />
      {split ? (
        <>
          <g className="egg-top-fly">
            <g clipPath="url(#egg-top-clip)">
              <path d={SHELL} fill="var(--egg-shell)" stroke="var(--egg-line)" strokeWidth="2" />
              <Decor />
            </g>
          </g>
          <g className="egg-bottom-fade">
            <g clipPath="url(#egg-bottom-clip)">
              <path d={SHELL} fill="var(--egg-shell)" stroke="var(--egg-line)" strokeWidth="2" />
              <Decor />
            </g>
            <path d={SEAM} stroke="var(--egg-crack)" strokeWidth="2.5" strokeLinejoin="round" fill="none" />
          </g>
          {SHARDS.map(([dx, dy, r], i) => (
            <path
              key={i}
              className="egg-shard"
              d="M100 104 l9 -6 l5 10 z"
              fill="var(--egg-shell)"
              stroke="var(--egg-line)"
              style={{ ["--sx" as string]: `${dx}px`, ["--sy" as string]: `${dy}px`, ["--sr" as string]: `${r}deg`, animationDelay: `${i * 25}ms` }}
            />
          ))}
        </>
      ) : (
        <>
          <path d={SHELL} fill="var(--egg-shell)" stroke="var(--egg-line)" strokeWidth="2" />
          <Decor />
          {CRACKS.slice(0, level).map((d, i) => (
            <path
              key={i}
              d={d}
              stroke="var(--egg-crack)"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="none"
              className="crack-draw"
            />
          ))}
          {level > 0 ? (
            // a peek of light through the cracks
            <ellipse cx="100" cy="104" rx={10 + level * 10} ry={3 + level * 2} fill="#fff6c8" opacity={0.15 * level} />
          ) : null}
        </>
      )}
    </svg>
  );
}
