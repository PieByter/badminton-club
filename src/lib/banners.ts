export type BannerTheme = "grass" | "blackhole" | "aurora" | "sakura" | "sparkle" | "grid";

export type BannerThemeConfig = {
  key: BannerTheme;
  label: string;
  description: string;
  emoji: string;
  particles: boolean;
};

export const BANNER_THEMES: Record<BannerTheme, BannerThemeConfig> = {
  grass: {
    key: "grass",
    label: "Grass Shadow",
    description: "Rumput bergoyang di bawah foto dengan firefly hijau yang melayang.",
    emoji: "🌿",
    particles: true,
  },
  blackhole: {
    key: "blackhole",
    label: "Black Hole 2D",
    description: "Disk akresi berputar dengan inti gelap dan debu bintang di sekelilingnya.",
    emoji: "🕳️",
    particles: true,
  },
  aurora: {
    key: "aurora",
    label: "Aurora Drift",
    description: "Cahaya aurora bergerak pelan dengan kabut warna hijau, biru, dan ungu.",
    emoji: "🌌",
    particles: true,
  },
  sakura: {
    key: "sakura",
    label: "Sakura Breeze",
    description: "Kelopak sakura jatuh perlahan di atas banner dengan nuansa pink lembut.",
    emoji: "🌸",
    particles: true,
  },
  sparkle: {
    key: "sparkle",
    label: "Star Dust",
    description: "Bintang kecil berkelip dan debu kosmik yang lembut di seluruh banner.",
    emoji: "✨",
    particles: true,
  },
  grid: {
    key: "grid",
    label: "Retro Grid",
    description: "Grid neon perspektif yang bergerak seperti dunia arcade 80-an.",
    emoji: "🟪",
    particles: false,
  },
};

export const BANNER_THEME_KEYS = Object.keys(BANNER_THEMES) as BannerTheme[];

export function isBannerTheme(value: unknown): value is BannerTheme {
  return typeof value === "string" && value in BANNER_THEMES;
}

export function getBannerTheme(value: string | undefined | null): BannerThemeConfig {
  return isBannerTheme(value) ? BANNER_THEMES[value] : BANNER_THEMES.aurora;
}
