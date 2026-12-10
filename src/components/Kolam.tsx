/** A light pulli-kolam pattern, used sparingly as a background texture. */
export function KolamBackdrop({ className = "", id = "kolam" }: { className?: string; id?: string }) {
  return (
    <svg className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true">
      <defs>
        <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
          <circle cx="24" cy="24" r="1.8" fill="currentColor" />
          <circle cx="0" cy="0" r="1.8" fill="currentColor" />
          <circle cx="48" cy="0" r="1.8" fill="currentColor" />
          <circle cx="0" cy="48" r="1.8" fill="currentColor" />
          <circle cx="48" cy="48" r="1.8" fill="currentColor" />
          <path
            d="M24 6 C34 6 42 14 42 24 C42 34 34 42 24 42 C14 42 6 34 6 24 C6 14 14 6 24 6 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path d="M0 24 C8 16 16 8 24 0 M24 48 C32 40 40 32 48 24" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
