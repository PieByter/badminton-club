export const THEMES = [
  {
    key: "court",
    name: "Court Green",
    description: "Lime + hijau lapangan. Tema default Smash Club.",
    swatch: "#c9ff4a",
    surface: "#0a120d",
  },
  {
    key: "midnight",
    name: "Midnight Blue",
    description: "Cyan dingin dengan biru malam.",
    swatch: "#67e8f9",
    surface: "#0a1020",
  },
  {
    key: "sakura",
    name: "Sakura",
    description: "Pink lembut dengan nuansa plum gelap.",
    swatch: "#fb7185",
    surface: "#180b14",
  },
  {
    key: "cyber",
    name: "Cyber Violet",
    description: "Violet neon dan indigo futuristik.",
    swatch: "#c084fc",
    surface: "#100a20",
  },
  {
    key: "ember",
    name: "Ember",
    description: "Oranye hangat dan amber membara.",
    swatch: "#fb923c",
    surface: "#180e09",
  },
] as const;

export type ThemeKey = (typeof THEMES)[number]["key"];

export const DEFAULT_THEME: ThemeKey = "court";
export const THEME_COOKIE = "smash_theme";

export function isTheme(value: string | undefined | null): value is ThemeKey {
  return Boolean(value && THEMES.some((theme) => theme.key === value));
}
