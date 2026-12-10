/** Five simple, original mood faces (1 = really hard … 5 = great). */
export function MoodFace({ mood, size = 44 }: { mood: number; size?: number }) {
  const fills = ["#c9d3e6", "#d7dfc9", "#f3e2a6", "#bfe3a8", "#ffd27a"];
  const mouths = [
    "M15 31 Q22 24 29 31",
    "M15 30 Q22 27 29 30",
    "M15 29 L29 29",
    "M15 27 Q22 33 29 27",
    "M13 26 Q22 37 31 26 Z",
  ];
  const i = mood - 1;
  return (
    <svg viewBox="0 0 44 44" width={size} height={size} aria-hidden="true">
      <circle cx="22" cy="22" r="20" fill={fills[i]} />
      <circle cx="15.5" cy="18" r="2.4" fill="#1d2a22" />
      <circle cx="28.5" cy="18" r="2.4" fill="#1d2a22" />
      {i === 0 ? <path d="M12 13 l5 2 M32 13 l-5 2" stroke="#1d2a22" strokeWidth="1.8" strokeLinecap="round" /> : null}
      <path
        d={mouths[i]}
        stroke="#1d2a22"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill={i === 4 ? "#1d2a22" : "none"}
      />
      {i >= 3 ? (
        <>
          <circle cx="11" cy="25" r="3" fill="#ef8a7a" opacity=".45" />
          <circle cx="33" cy="25" r="3" fill="#ef8a7a" opacity=".45" />
        </>
      ) : null}
    </svg>
  );
}
