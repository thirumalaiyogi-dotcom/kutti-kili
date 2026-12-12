/** Kili's face for each mood (1 = really hard … 5 = great), from our own painted expression sheet. */
export function MoodFace({ mood, size = 44 }: { mood: number; size?: number }) {
  const m = Math.min(5, Math.max(1, Math.round(mood)));
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny decorative face
    <img
      src={`/kili/mood/${m}.webp`}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      decoding="async"
      className="inline-block rounded-full bg-[#fbf3df] ring-2 ring-white/70"
      style={{ width: size, height: size }}
    />
  );
}
