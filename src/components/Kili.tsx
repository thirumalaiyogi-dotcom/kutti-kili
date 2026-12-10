/**
 * Kutti Kili: an original, flat illustration of a small green parrot.
 * Pure SVG so it stays sharp and tiny (no image download).
 */
type Props = {
  size?: number;
  className?: string;
  /** "idle" bobs gently and blinks; "still" is static (for share cards). */
  mode?: "idle" | "still" | "happy";
  title?: string;
};

export function Kili({ size = 180, className = "", mode = "idle", title }: Props) {
  const anim = mode === "idle" ? "kili-bob" : mode === "happy" ? "kili-hop" : "";
  return (
    <svg
      viewBox="0 0 200 220"
      width={size}
      height={(size * 220) / 200}
      className={`${anim} ${className}`}
      role="img"
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      {/* soft ground shadow */}
      <ellipse cx="100" cy="206" rx="46" ry="7" fill="var(--kili-shadow)" />

      {/* tail feathers */}
      <path d="M86 160 C72 188 60 204 44 214 C62 212 84 198 100 172 Z" fill="var(--kili-dark)" />
      <path d="M96 166 C92 192 86 206 80 216 C94 208 106 192 110 172 Z" fill="var(--kili-mid)" />

      {/* body */}
      <path
        d="M100 50 C140 50 160 84 158 122 C156 160 132 186 100 186 C66 186 44 160 44 124 C44 84 64 50 100 50 Z"
        fill="var(--kili-body)"
      />
      {/* soft light on the head */}
      <ellipse cx="84" cy="76" rx="18" ry="11" fill="#fff" opacity=".12" transform="rotate(-25 84 76)" />
      {/* belly */}
      <path
        d="M112 104 C138 108 148 134 142 156 C136 174 120 182 106 180 C92 176 86 158 90 138 C94 118 100 104 112 104 Z"
        fill="var(--kili-belly)"
      />
      {/* wing */}
      <path
        d="M60 108 C52 136 62 166 92 178 C84 156 82 132 90 110 C82 100 68 100 60 108 Z"
        fill="var(--kili-dark)"
      />
      <path d="M66 120 C64 140 72 158 86 168" stroke="var(--kili-turmeric)" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".9" />

      {/* head tuft */}
      <path d="M96 54 C90 42 96 32 106 30 C104 40 108 46 114 52 Z" fill="var(--kili-mid)" />

      {/* cheek */}
      <ellipse cx="121" cy="111" rx="6.5" ry="4" fill="var(--kili-turmeric)" opacity=".6" />

      {/* eye */}
      <g className={mode === "still" ? "" : "kili-blink"} style={{ transformOrigin: "118px 92px" }}>
        <circle cx="118" cy="92" r="10" fill="var(--kili-eyering)" />
        <circle cx="118" cy="92" r="6.5" fill="#1B2420" />
        <circle cx="120.5" cy="89.5" r="2.2" fill="#fff" />
      </g>

      {/* beak: lower mandible, then the hooked upper one over it */}
      <path d="M133 104 C140 103 146 107 147 113 C145 118 139 119 134 113 Z" fill="var(--kili-beak-dark)" />
      <path d="M130 90 C144 83 160 90 161 105 C161 113 157 119 151 122 C152 114 148 106 140 104 C136 103 133 104 130 105 Z" fill="var(--kili-beak)" />

      {/* feet */}
      <path d="M88 184 l-6 12 M88 184 l2 12 M114 184 l-2 12 M114 184 l6 12" stroke="var(--kili-feet)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
