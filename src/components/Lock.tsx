/** Small "🔒 ₹99" tag for things that open with the one-time unlock. */
export function LockTag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-turmeric/20 px-2 py-0.5 text-[0.7rem] font-semibold text-ink" aria-hidden="true">
      {label}
    </span>
  );
}

export const UNLOCK_HREF = "/settings#premium";
