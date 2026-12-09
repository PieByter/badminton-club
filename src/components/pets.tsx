"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  getFlyingVariantIndex,
  getPet,
  petVariantIndex,
  resolvePetKey,
  type PetVariant,
} from "@/lib/pets";
import { cn } from "@/lib/utils";

export type PetSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type PetPose = "front" | "side";

const SIZE_CLASSES: Record<PetSize, string> = {
  xs: "size-5",
  sm: "size-7",
  md: "size-8",
  lg: "size-11",
  xl: "size-14",
  "2xl": "size-20",
  "3xl": "size-28",
};

const SIZE_PX: Record<PetSize, number> = {
  xs: 20,
  sm: 28,
  md: 32,
  lg: 44,
  xl: 56,
  "2xl": 80,
  "3xl": 112,
};

function PetArt({
  variant,
  pose,
  sizePx,
}: {
  variant: PetVariant;
  pose: PetPose;
  sizePx: number;
}) {
  if (variant.kind === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- pixel-art assets are tiny; next/image is unnecessary
      <img
        src={variant.src}
        alt=""
        draggable={false}
        className={cn("pet-image", pose === "side" && "pet-image-side")}
      />
    );
  }

  // Pakai side-view untuk semua tampilan. Front-view di sheet beberapa hewan
  // cuma berupa kepala/idle frame (mouse, snake), jadi terlihat rusak di
  // ukuran kecil. Side-view selalu menampilkan badan penuh dan menghadap kanan.
  const rowY = variant.y;
  const sheet = variant.sheet ?? {
    src: "/pets/tth-animals.png",
    width: 256,
    height: 480,
  };
  const frameWidth = sheet.frameWidth ?? 16;
  const frameHeight = sheet.frameHeight ?? 16;
  const frames = variant.frames ?? 4;

  return (
    <span
      className="pet-sprite"
      style={
        {
          width: frameWidth,
          height: frameHeight,
          backgroundImage: `url("${encodeURI(sheet.src)}")`,
          backgroundSize: `${sheet.width}px ${sheet.height}px`,
          backgroundPosition: `-${variant.x}px -${rowY}px`,
          "--pet-start-x": `-${variant.x}px`,
          "--pet-end-x": `-${variant.x + frameWidth * frames}px`,
          animationTimingFunction: `steps(${frames})`,
          transform: `scale(${sizePx / frameWidth})`,
          filter: variant.filter,
        } as CSSProperties
      }
      aria-hidden="true"
    />
  );
}

export function PetSprite({
  pet,
  size = "md",
  pose = "front",
  variant,
  seed,
  flying = false,
  interactive = false,
  onClick,
  className,
  showLabel = false,
}: {
  pet: string | null | undefined;
  size?: PetSize;
  pose?: PetPose;
  variant?: number | null;
  seed?: string | number | null;
  flying?: boolean;
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
  showLabel?: boolean;
}) {
  const [special, setSpecial] = useState(false);
  const timer = useRef<number | null>(null);
  const data = getPet(pet);
  const key = resolvePetKey(pet);
  const variants = data.variants;
  const baseVariantIndex = petVariantIndex(variants.length, seed, variant);
  const variantIndex =
    flying && key ? getFlyingVariantIndex(key, baseVariantIndex) : baseVariantIndex;
  const chosen = key ? variants[variantIndex] : null;
  const displayName = chosen ? `${data.name} · ${chosen.name}` : data.name;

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
        <span className={cn("pet-body absolute inset-0 grid place-items-center", special && "pet-special")}>
          {chosen ? (
            <PetArt variant={chosen} pose={pose} sizePx={SIZE_PX[size]} />
          ) : (
            <span
              className="grid h-full w-full place-items-center leading-none"
              style={{ fontSize: SIZE_PX[size] * 0.72 }}
            >
              {data.emoji}
            </span>
          )}
        </span>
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
      {showLabel && <span className="sr-only">{displayName}</span>}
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
          onClick?.();
        }}
        className={cn("pet-interactive relative inline-grid shrink-0 place-items-center", className)}
        aria-label={`Main dengan ${displayName}`}
        title={`Klik untuk main dengan ${displayName}`}
      >
        {content}
      </button>
    );
  }

  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center", className)} title={displayName}>
      {content}
    </span>
  );
}
