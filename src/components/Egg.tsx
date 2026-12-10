type Props = { size?: number; cracked?: boolean; className?: string };

/** An original egg: off-white with a turmeric band and kolam dots. */
export function Egg({ size = 170, cracked = false, className = "" }: Props) {
  return (
    <svg viewBox="0 0 200 220" width={size} height={(size * 220) / 200} className={className} aria-hidden="true">
      <ellipse cx="100" cy="206" rx="46" ry="7" fill="var(--kili-shadow)" />
      <path
        d="M100 24 C140 24 164 92 164 132 C164 172 136 200 100 200 C64 200 36 172 36 132 C36 92 60 24 100 24 Z"
        fill="var(--egg-shell)"
        stroke="var(--egg-line)"
        strokeWidth="2"
      />
      {/* turmeric zigzag band */}
      <path
        d="M42 120 L56 108 L70 120 L84 108 L98 120 L112 108 L126 120 L140 108 L154 120 L160 116"
        stroke="var(--kili-turmeric)"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      {/* kolam dots */}
      {[
        [70, 146], [100, 146], [130, 146],
        [85, 166], [115, 166],
        [100, 184],
        [85, 80], [115, 80], [100, 60],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" fill="var(--kili-body)" opacity=".7" />
      ))}
      {cracked ? (
        <path
          d="M52 96 L72 106 L84 92 L100 108 L116 92 L130 106 L148 96"
          stroke="var(--egg-crack)"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
          className="crack-draw"
        />
      ) : null}
    </svg>
  );
}
