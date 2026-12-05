"use client";

import { useEffect, useRef, useState } from "react";
import { getPet, isPetKey, type PetKey } from "@/lib/pets";
import { cn } from "@/lib/utils";

export type PetSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const SIZE_CLASSES: Record<PetSize, string> = {
  xs: "size-5",
  sm: "size-7",
  md: "size-8",
  lg: "size-11",
  xl: "size-14",
  "2xl": "size-20",
  "3xl": "size-28",
};

function PetSvg({ pet, special }: { pet: PetKey; special: boolean }) {
  const common = "h-full w-full overflow-visible";
  const bodyClass = cn("pet-body", special && "pet-special");

  if (pet === "chick") {
    return (
      <svg viewBox="0 0 64 64" className={common} aria-hidden="true">
        <g className={bodyClass}>
          <path d="M27 16c1.5-5 6-6 8-3" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="32" cy="41" rx="19" ry="16" fill="#fde68a" stroke="#f59e0b" strokeWidth="2.5" />
          <ellipse cx="20" cy="42" rx="6" ry="10" fill="#fbbf24" className="pet-wing" />
          <circle cx="26.5" cy="35" r="2.2" fill="#422006" className="pet-eye" />
          <circle cx="37.5" cy="35" r="2.2" fill="#422006" className="pet-eye" />
          <path d="M32 38.5l4.5 4-4.5 3-4.5-3 4.5-4Z" fill="#f97316" />
          <path d="M25 56v5M39 56v5" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="31" cy="27" r="1.2" fill="#fbbf24" />
        </g>
      </svg>
    );
  }

  if (pet === "cat") {
    return (
      <svg viewBox="0 0 64 64" className={common} aria-hidden="true">
        <g className={bodyClass}>
          <path d="M47 44c9-1 11-11 4-16-4-2.5-9 1-7 5.5" fill="none" stroke="#f97316" strokeWidth="5" strokeLinecap="round" className="pet-tail" />
          <circle cx="32" cy="37" r="16" fill="#fdba74" stroke="#ea580c" strokeWidth="2.5" />
          <path d="M20 27 17 13l11 6M44 27l3-14-11 6" fill="#fdba74" stroke="#ea580c" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="m20 24-1.5-7 5.5 3M44 24l1.5-7-5.5 3" fill="#fca5a5" />
          <circle cx="26.5" cy="36" r="2.1" fill="#431407" className="pet-eye" />
          <circle cx="37.5" cy="36" r="2.1" fill="#431407" className="pet-eye" />
          <path d="m32 41 2.5 2-2.5 2-2.5-2 2.5-2Z" fill="#9a3412" />
          <path d="M32 45v3" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M18 40h-9M18 44l-8 2M46 40h9M46 44l8 2" stroke="#9a3412" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
          <path d="M28 49c2 2 6 2 8 0" fill="none" stroke="#9a3412" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (pet === "fox") {
    return (
      <svg viewBox="0 0 64 64" className={common} aria-hidden="true">
        <g className={bodyClass}>
          <path d="M45 47c10-1 13-10 7-17-2.5-3-7-1-6 3 1 3 5 3 5 0" fill="#fb923c" stroke="#c2410c" strokeWidth="2" strokeLinejoin="round" className="pet-tail" />
          <path d="M17 28 14 10l14 8M47 28l3-18-14 8" fill="#fb923c" stroke="#c2410c" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M20 27 31 36 44 27" fill="#fdba74" stroke="#c2410c" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 27 32 39 44 27 40 48 32 53 24 48 20 27Z" fill="#fb923c" stroke="#c2410c" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M25 41c2-4 12-4 14 0 1.5 3-1 8-7 8s-8.5-5-7-8Z" fill="#fff7ed" />
          <circle cx="26" cy="37" r="2.1" fill="#431407" className="pet-eye" />
          <circle cx="38" cy="37" r="2.1" fill="#431407" className="pet-eye" />
          <path d="m32 42 3 2-3 2.5-3-2.5 3-2Z" fill="#431407" />
          <path d="M32 46v2" stroke="#431407" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={common} aria-hidden="true">
      <g className={bodyClass}>
        <path d="M17 44c-7-3-9-12-3-18 4-4 10-1 9 4-1 4-7 4-8 0" fill="#34d399" stroke="#047857" strokeWidth="2" className="pet-tail" />
        <path d="M22 22 15 13l2 12M42 22l7-9-2 12" fill="#a7f3d0" stroke="#047857" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="32" cy="36" r="17" fill="#6ee7b7" stroke="#047857" strokeWidth="2.5" />
        <path d="M46 33c6-8 11-2 5 5-3 4-7 4-9 1" fill="#34d399" stroke="#047857" strokeWidth="2" className="pet-wing" />
        <path d="M25 26h6M33 26h6" stroke="#047857" strokeWidth="3" strokeLinecap="round" />
        <circle cx="26" cy="36" r="2.2" fill="#064e3b" className="pet-eye" />
        <circle cx="38" cy="36" r="2.2" fill="#064e3b" className="pet-eye" />
        <path d="M25 44c3 4 11 4 14 0" fill="none" stroke="#065f46" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="28" cy="48" r="1.2" fill="#047857" />
        <circle cx="36" cy="48" r="1.2" fill="#047857" />
        <path d="M45 23c4-5 7-3 6 1" fill="none" stroke="#a7f3d0" strokeWidth="2" strokeLinecap="round" className="pet-wing" />
      </g>
    </svg>
  );
}

export function PetSprite({
  pet,
  size = "md",
  interactive = false,
  className,
  showLabel = false,
}: {
  pet: string | null | undefined;
  size?: PetSize;
  interactive?: boolean;
  className?: string;
  showLabel?: boolean;
}) {
  const [special, setSpecial] = useState(false);
  const timer = useRef<number | null>(null);
  const data = getPet(pet);
  const valid = isPetKey(pet);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const trigger = () => {
    if (!interactive) return;
    if (timer.current) window.clearTimeout(timer.current);
    setSpecial(false);
    window.requestAnimationFrame(() => setSpecial(true));
    timer.current = window.setTimeout(() => setSpecial(false), 1100);
  };

  const content = (
    <>
      <span className={cn("relative block", SIZE_CLASSES[size])}>
        {valid ? (
          <PetSvg pet={pet as PetKey} special={special} />
        ) : (
          <span className="grid h-full w-full place-items-center text-[0.9em] leading-none">{data.emoji}</span>
        )}
        {special && (
          <span className="pet-sparkles pointer-events-none absolute -right-2 -top-2 text-xs">
            ✨
          </span>
        )}
      </span>
      {special && (
        <span className="pet-speech pointer-events-none absolute -left-2 -top-7 whitespace-nowrap rounded-full border border-white/15 bg-[#07110a] px-2 py-0.5 text-[9px] font-bold text-white shadow-lg">
          {data.special}
        </span>
      )}
      {showLabel && <span className="sr-only">{data.name}</span>}
    </>
  );

  if (interactive) {
    return (
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          trigger();
        }}
        className={cn("pet-interactive relative inline-grid shrink-0 place-items-center", className)}
        aria-label={`Main dengan ${data.name}`}
        title={`Klik untuk main dengan ${data.name}`}
      >
        {content}
      </button>
    );
  }

  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center", className)} title={data.name}>
      {content}
    </span>
  );
}
