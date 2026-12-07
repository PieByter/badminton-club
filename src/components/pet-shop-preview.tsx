"use client";

import { useState } from "react";
import { PetSprite, type PetSize } from "./pets";
import { getPet } from "@/lib/pets";
import { cn } from "@/lib/utils";

export function PetShopPreview({
  pet,
  size = "3xl",
}: {
  pet: string;
  size?: PetSize;
}) {
  const [selected, setSelected] = useState(0);
  const data = getPet(pet);
  const variants = data.variants;
  const activeIndex = variants.length > 0 ? Math.min(selected, variants.length - 1) : 0;
  const active = variants[activeIndex];

  return (
    <div className="flex flex-col items-center gap-2">
      <PetSprite pet={pet} variant={activeIndex} size={size} interactive />
      {variants.length > 1 && (
        <div className="flex max-w-[220px] flex-wrap items-center justify-center gap-1.5">
          {variants.map((variant, index) => (
            <button
              key={variant.name}
              type="button"
              onClick={() => setSelected(index)}
              title={`Preview ${variant.name}`}
              aria-label={`Preview varian ${variant.name}`}
              aria-pressed={index === activeIndex}
              className={cn(
                "rounded-full border p-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon/60",
                index === activeIndex
                  ? "border-neon bg-neon/15 shadow-[0_0_10px_rgba(201,255,74,0.18)]"
                  : "border-white/10 bg-black/40 hover:border-white/30 hover:bg-white/10",
              )}
            >
              <PetSprite pet={pet} variant={index} size="xs" />
            </button>
          ))}
        </div>
      )}
      {active && (
        <span className="rounded-full border border-white/10 bg-black/40 px-2 py-0.5 text-[9px] font-semibold text-zinc-400">
          Preview: {active.name}
        </span>
      )}
    </div>
  );
}
