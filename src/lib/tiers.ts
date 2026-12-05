export type Tier = {
  name: string;
  min: number;
  max: number;
  emoji: string;
  text: string;
  bg: string;
  border: string;
  gradient: string;
};

export const TIERS: Tier[] = [
  {
    name: "Rookie",
    min: 0,
    max: 999,
    emoji: "🌱",
    text: "text-stone-300",
    bg: "bg-stone-500/15",
    border: "border-stone-400/30",
    gradient: "from-stone-400 to-stone-600",
  },
  {
    name: "Bronze",
    min: 1000,
    max: 1149,
    emoji: "🥉",
    text: "text-orange-300",
    bg: "bg-orange-500/15",
    border: "border-orange-400/30",
    gradient: "from-orange-400 to-orange-700",
  },
  {
    name: "Silver",
    min: 1150,
    max: 1299,
    emoji: "🥈",
    text: "text-slate-200",
    bg: "bg-slate-400/15",
    border: "border-slate-300/30",
    gradient: "from-slate-300 to-slate-500",
  },
  {
    name: "Gold",
    min: 1300,
    max: 1449,
    emoji: "🥇",
    text: "text-yellow-300",
    bg: "bg-yellow-500/15",
    border: "border-yellow-400/30",
    gradient: "from-yellow-300 to-amber-600",
  },
  {
    name: "Platinum",
    min: 1450,
    max: 1599,
    emoji: "💎",
    text: "text-cyan-300",
    bg: "bg-cyan-500/15",
    border: "border-cyan-400/30",
    gradient: "from-cyan-300 to-teal-600",
  },
  {
    name: "Diamond",
    min: 1600,
    max: 1799,
    emoji: "🔷",
    text: "text-sky-300",
    bg: "bg-sky-500/15",
    border: "border-sky-400/30",
    gradient: "from-sky-300 to-blue-700",
  },
  {
    name: "Legend",
    min: 1800,
    max: Number.POSITIVE_INFINITY,
    emoji: "👑",
    text: "text-lime-300",
    bg: "bg-lime-400/15",
    border: "border-lime-400/30",
    gradient: "from-lime-300 to-emerald-600",
  },
];

export function getTier(mmr: number): Tier {
  return TIERS.find((tier) => mmr >= tier.min && mmr <= tier.max) ?? TIERS[TIERS.length - 1];
}

export function nextTier(mmr: number): { next: Tier; remaining: number; progress: number } | null {
  const index = TIERS.findIndex((tier) => mmr >= tier.min && mmr <= tier.max);
  if (index < 0 || index === TIERS.length - 1) return null;
  const current = TIERS[index];
  const next = TIERS[index + 1];
  const span = next.min - current.min;
  const done = Math.max(0, mmr - current.min);
  return {
    next,
    remaining: Math.max(0, next.min - mmr),
    progress: Math.min(100, Math.round((done / span) * 100)),
  };
}

export const AVATAR_COLORS: Record<string, string> = {
  lime: "from-lime-300 to-emerald-600 text-emerald-950",
  emerald: "from-emerald-300 to-teal-700 text-teal-950",
  cyan: "from-cyan-300 to-blue-600 text-blue-950",
  sky: "from-sky-300 to-indigo-600 text-indigo-950",
  violet: "from-violet-300 to-purple-700 text-purple-950",
  rose: "from-rose-300 to-pink-600 text-rose-950",
  amber: "from-amber-300 to-orange-600 text-orange-950",
  stone: "from-stone-300 to-stone-600 text-stone-950",
};

export const AVATAR_COLOR_KEYS = Object.keys(AVATAR_COLORS);

export const LEVEL_LABELS: Record<string, string> = {
  all: "Semua level",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const SESSION_STATUS_LABELS: Record<string, string> = {
  open: "Open",
  closed: "Ditutup",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export const TOURNAMENT_STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  registration: "Pendaftaran",
  ongoing: "Berlangsung",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export const TOURNAMENT_TYPE_LABELS: Record<string, string> = {
  monthly: "Bulanan",
  annual: "Tahunan",
  special: "Spesial",
};

export const TOURNAMENT_FORMAT_LABELS: Record<string, string> = {
  singles: "Singles",
  doubles: "Doubles",
  mixed: "Mixed doubles",
};

export const REWARD_CATEGORY_LABELS: Record<string, string> = {
  racket: "Raket",
  string: "Senar",
  shuttlecock: "Shuttlecock",
  apparel: "Apparel",
  profile: "Profil",
  other: "Lainnya",
};
