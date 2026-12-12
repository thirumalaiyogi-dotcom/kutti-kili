/** A small brass bowl that fills with grains (தானியம்). */
export function GrainBowl({ grains, size, label, compact = false }: { grains: number; size: number; label: string; compact?: boolean }) {
  const pct = Math.max(0, Math.min(1, grains / size));
  const fillTop = 58 - pct * 26; // y of the grain surface
  return (
    <div className={`flex items-center ${compact ? "gap-1.5" : "gap-3"}`}>
      <svg viewBox="0 0 80 70" width={compact ? 40 : 56} height={compact ? 35 : 49} role="img" aria-label={`${label}: ${grains} / ${size}`}>
        <defs>
          <clipPath id="bowl-clip">
            <path d="M8 30 H72 C72 50 58 62 40 62 C22 62 8 50 8 30 Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#bowl-clip)">
          <rect x="0" y={fillTop} width="80" height="70" fill="var(--turmeric)" opacity=".9" />
          {pct > 0
            ? Array.from({ length: 9 }, (_, i) => (
                <ellipse key={i} cx={14 + i * 6.5} cy={fillTop + (i % 2) * 2} rx="2.4" ry="1.6" fill="#fff3c9" />
              ))
            : null}
        </g>
        <path d="M8 30 H72 C72 50 58 62 40 62 C22 62 8 50 8 30 Z" fill="none" stroke="#b7862a" strokeWidth="3" />
        <ellipse cx="40" cy="30" rx="32" ry="4" fill="none" stroke="#b7862a" strokeWidth="3" />
        <path d="M30 63 h20 v4 h-20 z" fill="#b7862a" />
      </svg>
      <div>
        {compact ? null : <div className="text-sm font-medium text-ink-2">{label}</div>}
        <div className="text-lg font-bold tabular-nums text-ink">
          {grains} <span className="text-ink-2">/ {size}</span>
        </div>
      </div>
    </div>
  );
}
