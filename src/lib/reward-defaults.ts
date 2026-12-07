import { BANNER_THEMES } from "./banners";
import { FRAME_STYLES, type CosmeticKind } from "./cosmetics";
import { PETS, resolvePetKey } from "./pets";

/**
 * Nama bawaan untuk item hasil seed. Item dengan payload bawaan tidak boleh
 * di-rename oleh admin supaya label toko tetap konsisten dengan asetnya.
 */
const DEFAULT_TITLE_NAMES = new Set(["Net Ninja", "The Wall", "Court Wizard", "Rally Master", "Smash King"]);

export function getDefaultRewardName(kind: CosmeticKind, payload: string): string | null {
  if (kind === "frame") return FRAME_STYLES[payload]?.label ?? null;
  if (kind === "background") {
    const theme = BANNER_THEMES[payload as keyof typeof BANNER_THEMES];
    return theme?.label ?? null;
  }
  if (kind === "pet") {
    const key = resolvePetKey(payload);
    return key ? PETS[key].name : null;
  }
  return DEFAULT_TITLE_NAMES.has(payload) ? payload : null;
}
