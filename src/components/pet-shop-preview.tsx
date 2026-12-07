"use client";

import { useState } from "react";
import { PetSprite, type PetSize } from "./pets";
import { getPet } from "@/lib/pets";
import { setPetVariantAction } from "@/lib/actions/member";
import { cn } from "@/lib/utils";

export function PetShopPreview({
  pet,
  size = "3xl",
  itemId,
  initialVariant = 0,
}: {
  pet: string;
  size?: PetSize;
  itemId?: number;
  initialVariant?: number;
}) {
  const data = getPet(pet);
  const variants = data.variants;
  const [selected, setSelected] = useState(initialVariant);
  const activeIndex = variants.length > 0 ? Math.min(Math.max(0, selected), variants.length - 1) : 0;
  const active = variants[activeIndex];
  const owned = Boolean(itemId);

  return (
    <div className="flex flex-col items-center gap-2">
      <PetSprite pet={pet} variant={activeIndex} size={size} interactive />

      {variants.length > 1 && (
        <>
          {owned ? (
            <form action={setPetVariantAction} className="flex max-w-[220px] flex-wrap items-center justify-center gap-1.5">
              <input type="hidden" name="itemId" value={itemId} />
              <input type="hidden" name="redirectTo" value="/rewards?kind=pet" />
              {variants.map((variant, index) => (
                <button
                  key={variant.name}
                  type="submit"
                  name="variant"
                  value={index}
                  onClick={() => setSelected(index)}
                  title={variant.name}
                  aria-label={`Pakai skin ${variant.name}`}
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
            </form>
          ) : (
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
          <p className="text-[8px] font-semibold uppercase tracking-wide text-zinc-600">
            {owned ? "Klik skin untuk langsung pakai" : "Klik skin untuk preview"}
          </p>
        </>
      )}

      {active && (
        <span className="rounded-full border border-white/10 bg-black/40 px-2 py-0.5 text-[9px] font-semibold text-zinc-400">
          {owned ? "Pilih skin" : "Preview"}: {active.name}
        </span>
      )}
    </div>
  );
}
