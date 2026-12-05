export type LevelGroupKey = "A" | "B" | "C" | "D";

export type Level = {
  name: string;
  group: LevelGroupKey;
  label: string;
  description: string;
  min: number;
  max: number;
  text: string;
  bg: string;
  border: string;
  gradient: string;
};

export const LEVEL_GROUPS: Record<
  LevelGroupKey,
  { key: LevelGroupKey; label: string; short: string; description: string; emoji: string; text: string; bg: string; border: string }
> = {
  A: {
    key: "A",
    label: "A — Elite",
    short: "Elite",
    description: "Level tertinggi. Pemain terkuat di klub, sering juara turnamen internal, atau mantan atlet.",
    emoji: "👑",
    text: "text-amber-300",
    bg: "bg-amber-400/10",
    border: "border-amber-400/30",
  },
  B: {
    key: "B",
    label: "B — Menengah Atas",
    short: "Menengah atas",
    description: "Teknik dasar sudah baik dan mulai taktis, tetapi belum konsisten di level A.",
    emoji: "🏸",
    text: "text-sky-300",
    bg: "bg-sky-400/10",
    border: "border-sky-400/30",
  },
  C: {
    key: "C",
    label: "C — Menengah Bawah",
    short: "Menengah bawah",
    description: "Sudah bisa bermain, tetapi footwork dan kontrol bola belum stabil.",
    emoji: "🌱",
    text: "text-emerald-300",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/30",
  },
  D: {
    key: "D",
    label: "D — Pemula",
    short: "Pemula",
    description: "Baru belajar pegangan raket, servis, dan dasar permainan.",
    emoji: "🐣",
    text: "text-stone-300",
    bg: "bg-stone-400/10",
    border: "border-stone-400/30",
  },
};

export const LEVELS: Level[] = [
  {
    name: "D2",
    group: "D",
    label: "Pemula baru",
    description: "Baru mengenal raket, grip, dan servis.",
    min: 0,
    max: 899,
    text: "text-stone-300",
    bg: "bg-stone-500/10",
    border: "border-stone-400/25",
    gradient: "from-stone-400 to-stone-600",
  },
  {
    name: "D1",
    group: "D",
    label: "Pemula",
    description: "Mulai bisa servis dan rally pendek.",
    min: 900,
    max: 999,
    text: "text-slate-300",
    bg: "bg-slate-500/10",
    border: "border-slate-400/25",
    gradient: "from-slate-400 to-slate-600",
  },
  {
    name: "C3",
    group: "C",
    label: "Dasar",
    description: "Dasar mulai terbentuk, tetapi masih banyak kesalahan sendiri.",
    min: 1000,
    max: 1099,
    text: "text-emerald-300",
    bg: "bg-emerald-500/10",
    border: "border-emerald-400/25",
    gradient: "from-emerald-300 to-teal-600",
  },
  {
    name: "C2",
    group: "C",
    label: "Berkembang",
    description: "Sudah bisa bermain; kontrol dan posisi belum stabil.",
    min: 1100,
    max: 1199,
    text: "text-green-300",
    bg: "bg-green-500/10",
    border: "border-green-400/25",
    gradient: "from-green-300 to-emerald-600",
  },
  {
    name: "C1",
    group: "C",
    label: "Menengah bawah",
    description: "Bisa rally, tetapi footwork dan kontrol masih bolong.",
    min: 1200,
    max: 1299,
    text: "text-lime-300",
    bg: "bg-lime-400/10",
    border: "border-lime-400/25",
    gradient: "from-lime-300 to-green-600",
  },
  {
    name: "B3",
    group: "B",
    label: "Menengah atas awal",
    description: "Teknik dasar baik, tetapi konsistensi belum terjaga.",
    min: 1300,
    max: 1399,
    text: "text-cyan-300",
    bg: "bg-cyan-500/10",
    border: "border-cyan-400/25",
    gradient: "from-cyan-300 to-sky-600",
  },
  {
    name: "B2",
    group: "B",
    label: "Menengah atas",
    description: "Mulai bermain taktis, tetapi masih naik-turun di level atas.",
    min: 1400,
    max: 1499,
    text: "text-sky-300",
    bg: "bg-sky-500/10",
    border: "border-sky-400/25",
    gradient: "from-sky-300 to-blue-600",
  },
  {
    name: "B1",
    group: "B",
    label: "Menengah atas+",
    description: "Solid dan taktis; siap menembus level A.",
    min: 1500,
    max: 1599,
    text: "text-blue-300",
    bg: "bg-blue-500/10",
    border: "border-blue-400/25",
    gradient: "from-blue-300 to-indigo-600",
  },
  {
    name: "A3",
    group: "A",
    label: "Elite",
    description: "Teknik dan taktik matang; mulai konsisten di level atas.",
    min: 1600,
    max: 1699,
    text: "text-orange-300",
    bg: "bg-orange-500/10",
    border: "border-orange-400/25",
    gradient: "from-orange-300 to-amber-600",
  },
  {
    name: "A2",
    group: "A",
    label: "Elite+",
    description: "Konsisten di level atas; sering jadi penantang juara.",
    min: 1700,
    max: 1799,
    text: "text-amber-300",
    bg: "bg-amber-500/10",
    border: "border-amber-400/30",
    gradient: "from-amber-300 to-orange-600",
  },
  {
    name: "A1",
    group: "A",
    label: "Top level",
    description: "Pemain terkuat di klub; juara internal atau mantan atlet.",
    min: 1800,
    max: Number.POSITIVE_INFINITY,
    text: "text-yellow-300",
    bg: "bg-yellow-500/15",
    border: "border-yellow-400/35",
    gradient: "from-yellow-200 via-amber-400 to-orange-500",
  },
];

export function getLevel(mmr: number): Level {
  return LEVELS.find((level) => mmr >= level.min && mmr <= level.max) ?? LEVELS[LEVELS.length - 1];
}

export function nextLevel(mmr: number): { next: Level; remaining: number; progress: number } | null {
  const index = LEVELS.findIndex((level) => mmr >= level.min && mmr <= level.max);
  if (index < 0 || index === LEVELS.length - 1) return null;
  const current = LEVELS[index];
  const next = LEVELS[index + 1];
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
  team: "Team",
};


