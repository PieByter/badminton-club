"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { PetSprite, type PetSize } from "./pets";
import { getPet } from "@/lib/pets";
import { setPetVariantAction } from "@/lib/actions/member";
import { cn } from "@/lib/utils";

export function PetVariantPicker({
  pet,
  itemId,
  initialVariant = 0,
  redirectTo = "/profile",
  size = "2xl",
  showPreview = true,
  equipped = false,
  className,
}: {
  pet: string;
  itemId?: number;
  initialVariant?: number;
  redirectTo?: string;
  size?: PetSize;
  showPreview?: boolean;
  equipped?: boolean;
  className?: string;
}) {
  const data = getPet(pet);
  const variants = data.variants;
  const [selected, setSelected] = useState(initialVariant);
  const activeIndex = variants.length > 0 ? Math.min(Math.max(0, selected), variants.length - 1) : 0;
  const active = variants[activeIndex];
  const owned = Boolean(itemId);
  const hasChoices = variants.length > 1;
  const previewSize: PetSize = hasChoices ? size : "3xl";

  if (variants.length === 0) return null;

  return (
    <div className={cn("flex flex-col items-center gap-1.5", className)}>
      {showPreview && <PetSprite pet={pet} variant={activeIndex} size={previewSize} interactive />}

      {hasChoices && (
        <div
          className="flex max-w-[300px] flex-wrap items-center justify-center gap-1.5"
          role="group"
          aria-label="Pilih warna skin"
        >
          {variants.map((variant, index) => (
            <button
              key={variant.name}
              type="button"
              onClick={() => setSelected(index)}
              title={variant.name}
              aria-label={`Preview skin ${variant.name}`}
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

      {owned && hasChoices ? (
        <>
          <p className="text-[8px] font-semibold uppercase tracking-wide text-zinc-600">
            Klik bulatan untuk preview
          </p>
          {equipped && activeIndex === initialVariant ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-emerald-300">
              <Check className="size-3" /> Skin aktif: {active?.name ?? "skin"}
            </span>
          ) : (
            <form action={setPetVariantAction}>
              <input type="hidden" name="itemId" value={itemId} />
              <input type="hidden" name="redirectTo" value={redirectTo} />
              <input type="hidden" name="variant" value={activeIndex} />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-full border border-neon/25 bg-neon/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-neon transition hover:bg-neon/15"
              >
                <Check className="size-3" /> Pakai {active?.name ?? "skin"}
              </button>
            </form>
          )}
        </>
      ) : !owned ? (
        <p className="text-[8px] font-semibold uppercase tracking-wide text-zinc-600">
          Preview: {active?.name ?? "skin"}
        </p>
      ) : null}
    </div>
  );
}
