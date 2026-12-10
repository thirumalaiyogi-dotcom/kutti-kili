import type { ButtonHTMLAttributes, ReactNode } from "react";

export function PrimaryButton({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`flex min-h-14 w-full items-center justify-center rounded-full bg-leaf px-6 text-lg font-semibold text-leaf-ink shadow-[0_6px_18px_-8px_rgba(47,138,77,0.7)] transition active:scale-[0.98] disabled:opacity-40 disabled:shadow-none ${className}`}
    />
  );
}

export function GhostButton({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`flex min-h-12 items-center justify-center rounded-full px-5 text-base font-medium text-ink-2 transition active:scale-[0.98] ${className}`}
    />
  );
}

export function Chip({
  selected,
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      {...props}
      className={`flex min-h-14 items-center gap-3 rounded-card border-2 px-4 text-left text-base font-medium transition active:scale-[0.98] ${
        selected
          ? "border-leaf bg-leaf-soft text-ink"
          : "border-line bg-surface text-ink hover:border-ink-2/40"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function Check({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`ml-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition ${
        on ? "border-leaf bg-leaf text-leaf-ink" : "border-line"
      }`}
    >
      {on ? (
        <svg viewBox="0 0 20 20" width="16" height="16">
          <path d="M5 10.5l3 3 7-7" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </span>
  );
}

export function TextField({
  label,
  id,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-2 block text-sm font-medium text-ink-2">{label}</span>
      <input
        id={id}
        {...props}
        className="min-h-14 w-full rounded-card border-2 border-line bg-surface px-4 text-lg text-ink placeholder:text-ink-2/60 focus:border-leaf focus:outline-none"
      />
    </label>
  );
}
