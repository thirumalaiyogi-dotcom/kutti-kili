import Link from "next/link";

export function CalmHeader({ title, back, href = "/calm" }: { title: string; back: string; href?: string }) {
  return (
    <header className="mt-1">
      <Link href={href} className="-ml-2 inline-flex min-h-11 items-center rounded-full px-2 text-base font-medium text-ink-2">
        {back}
      </Link>
      <h1 className="mt-1 text-[1.6rem] font-bold tracking-tight text-ink">{title}</h1>
    </header>
  );
}
