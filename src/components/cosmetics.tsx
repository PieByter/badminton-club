import { Sparkles, Star } from "lucide-react";
import type { CosmeticRarity, EquippedItem } from "@/lib/cosmetics";
import { getFrameStyle, RARITY_LABELS, RARITY_STYLES } from "@/lib/cosmetics";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";
import { PetSprite, type PetSize } from "./pets";

export function PetBubble({
  pet,
  emoji,
  size = "md",
  className,
  title,
  seed,
  variant,
  interactive = false,
}: {
  pet?: string;
  emoji?: string;
  size?: PetSize;
  className?: string;
  title?: string;
  seed?: string | number | null;
  variant?: number | null;
  interactive?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-grid place-items-center rounded-full border border-white/15 bg-[#07110a] p-0.5 shadow-lg",
        className,
      )}
      title={title}
      aria-label={title ? `Pet: ${title}` : "Pet"}
    >
      <PetSprite pet={pet ?? emoji} size={size} seed={seed} variant={variant} interactive={interactive} />
    </span>
  );
}

export function FramedAvatar({
  name,
  color = "lime",
  size = "md",
  frameKey,
  petKey,
  petEmoji,
  petName,
  petSeed,
  petVariant,
  petInteractive = false,
  ring = false,
  className,
}: {
  name: string;
  color?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  frameKey?: string;
  petKey?: string;
  petEmoji?: string;
  petName?: string;
  petSeed?: string | number | null;
  petVariant?: number | null;
  petInteractive?: boolean;
  ring?: boolean;
  className?: string;
}) {
  const frame = getFrameStyle(frameKey);
  const petSize = size === "xl" ? "lg" : size === "lg" ? "md" : size === "md" ? "sm" : "xs";

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 rounded-full",
        frame && cn("bg-gradient-to-br p-[3px]", frame.gradient, frame.glow),
        className,
      )}
    >
      <Avatar
        name={name}
        color={color}
        size={size}
        ring={ring}
        className={frame ? "ring-2 ring-[#07110a]" : undefined}
      />
      {(petKey || petEmoji) && (
        <PetBubble
          pet={petKey}
          emoji={petEmoji}
          size={petSize}
          title={petName}
          seed={petSeed ?? name}
          variant={petVariant}
          interactive={petInteractive}
          className="absolute -right-1 -top-1 z-20"
        />
      )}
    </span>
  );
}

export function TitleBadge({
  title,
  rarity = "common",
  className,
}: {
  title: string;
  rarity?: CosmeticRarity;
  className?: string;
}) {
  const style = RARITY_STYLES[rarity] ?? RARITY_STYLES.common;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        style.badge,
        className,
      )}
    >
      <Star className="size-2.5 fill-current" />
      {title}
    </span>
  );
}

export function RarityPill({ rarity, className }: { rarity: CosmeticRarity; className?: string }) {
  const style = RARITY_STYLES[rarity] ?? RARITY_STYLES.common;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider",
        style.badge,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {RARITY_LABELS[rarity] ?? rarity}
    </span>
  );
}

export function EquippedItemPanel({
  kindLabel,
  item,
  emptyHint,
}: {
  kindLabel: string;
  item?: EquippedItem;
  emptyHint: string;
}) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-zinc-500">{kindLabel}</p>
      {item ? (
        <div className="mt-1.5">
          <p className="truncate text-xs font-bold text-white">{item.name}</p>
          <div className="mt-1 flex items-center gap-1.5">
            <RarityPill rarity={item.rarity} />
            <span className="truncate text-[10px] text-zinc-500">
              {item.name === item.payload ? "" : item.payload}
            </span>
          </div>
        </div>
      ) : (
        <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-600">{emptyHint}</p>
      )}
    </div>
  );
}

export function CosmeticHeroBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/20 bg-violet-400/5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-violet-300">
      <Sparkles className="size-3" /> Cosmetic item
    </span>
  );
}
