import Link from "next/link";
import { cn } from "@/lib/utils";

export function ShuttleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M9 4.5h14l-3.1 12.5h-7.8L9 4.5Z" fill="currentColor" opacity="0.22" />
      <path d="M9 4.5h14l-3.1 12.5h-7.8L9 4.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12.4 4.5 14.5 17M16 4.5V17M19.6 4.5 17.5 17" stroke="currentColor" strokeWidth="1.1" opacity="0.7" />
      <path d="M13.4 17h5.2l-1 4.2h-3.2l-1-4.2Z" fill="currentColor" />
      <path d="M14.3 23.5c0-1.3 3.4-1.3 3.4 0s-3.4 1.3-3.4 0Z" fill="currentColor" opacity="0.65" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="Smash Club — Beranda">
      <span className="grid size-9 place-items-center rounded-xl bg-neon text-[#07110a] transition group-hover:rotate-[-6deg]">
        <ShuttleMark className="size-6" />
      </span>
      {!compact && (
        <span className="flex items-baseline gap-1.5 leading-none">
          <span className="display text-[26px] tracking-wide text-white">SMASH</span>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-neon">Club</span>
        </span>
      )}
    </Link>
  );
}
