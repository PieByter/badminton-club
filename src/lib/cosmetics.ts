export type CosmeticKind = "frame" | "title" | "pet" | "background";
export type CosmeticRarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export type EquippedItem = {
  id: number;
  name: string;
  payload: string;
  rarity: CosmeticRarity;
  variant: number;
};

export type EquippedCosmetics = {
  frame?: EquippedItem;
  title?: EquippedItem;
  pet?: EquippedItem;
  background?: EquippedItem;
};

export const KIND_LABELS: Record<CosmeticKind, string> = {
  frame: "Frame Avatar",
  title: "Special Title",
  pet: "Pet",
  background: "Profile Banner",
};

export const RARITY_LABELS: Record<CosmeticRarity, string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

export const RARITY_STYLES: Record<
  CosmeticRarity,
  { badge: string; text: string; glow: string; dot: string }
> = {
  common: {
    badge: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
    text: "text-zinc-300",
    glow: "shadow-[0_0_24px_-8px_rgba(161,161,170,0.4)]",
    dot: "bg-zinc-400",
  },
  uncommon: {
    badge: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    text: "text-emerald-300",
    glow: "shadow-[0_0_24px_-8px_rgba(52,211,153,0.45)]",
    dot: "bg-emerald-400",
  },
  rare: {
    badge: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    text: "text-sky-300",
    glow: "shadow-[0_0_28px_-4px_rgba(56,189,248,0.55)]",
    dot: "bg-sky-400",
  },
  epic: {
    badge: "border-violet-400/30 bg-violet-400/10 text-violet-300",
    text: "text-violet-300",
    glow: "shadow-[0_0_30px_-4px_rgba(167,139,250,0.6)]",
    dot: "bg-violet-400",
  },
  legendary: {
    badge: "border-amber-400/40 bg-amber-400/10 text-amber-300",
    text: "text-amber-300",
    glow: "shadow-[0_0_34px_-2px_rgba(251,191,36,0.65)]",
    dot: "bg-amber-400",
  },
};

export const FRAME_STYLES: Record<
  string,
  { label: string; gradient: string; glow: string; accent: string; emoji: string }
> = {
  neon: {
    label: "Neon Circuit",
    gradient: "from-lime-300 via-emerald-400 to-teal-500",
    glow: "shadow-[0_0_26px_-2px_rgba(163,230,53,0.6)]",
    accent: "text-lime-300",
    emoji: "🟢",
  },
  gold: {
    label: "Golden Ace",
    gradient: "from-yellow-200 via-amber-400 to-yellow-700",
    glow: "shadow-[0_0_26px_-2px_rgba(251,191,36,0.6)]",
    accent: "text-amber-300",
    emoji: "🟡",
  },
  frost: {
    label: "Frost Diamond",
    gradient: "from-cyan-200 via-sky-400 to-blue-600",
    glow: "shadow-[0_0_26px_-2px_rgba(56,189,248,0.6)]",
    accent: "text-sky-300",
    emoji: "🔵",
  },
  inferno: {
    label: "Inferno Smash",
    gradient: "from-orange-300 via-rose-500 to-red-700",
    glow: "shadow-[0_0_26px_-2px_rgba(251,113,133,0.6)]",
    accent: "text-rose-300",
    emoji: "🔴",
  },
  galaxy: {
    label: "Galaxy Legend",
    gradient: "from-fuchsia-400 via-violet-500 to-indigo-700",
    glow: "shadow-[0_0_30px_-2px_rgba(192,132,252,0.65)]",
    accent: "text-fuchsia-300",
    emoji: "🟣",
  },
  shadow: {
    label: "Shadow Court",
    gradient: "from-zinc-300 via-zinc-500 to-zinc-800",
    glow: "shadow-[0_0_24px_-4px_rgba(161,161,170,0.55)]",
    accent: "text-zinc-300",
    emoji: "⚫",
  },
};

export const FRAME_KEYS = Object.keys(FRAME_STYLES);

export function getFrameStyle(key: string | undefined) {
  if (!key) return null;
  return FRAME_STYLES[key] ?? null;
}
