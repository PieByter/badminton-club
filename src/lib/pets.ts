export const PETS = {
  pigeon: {
    name: "Shuttle Pigeon",
    emoji: "🕊️",
    special: "Coo!",
    accent: "#cbd5e1",
    description: "Merpati lapangan yang ikut terbang ke setiap sesi. Tenang di luar, cepat saat rally.",
    spriteY: 240,
  },
  mouse: {
    name: "Court Mouse",
    emoji: "🐭",
    special: "Squeak!",
    accent: "#d6b48a",
    description: "Tikus kecil lincah yang suka menyelinap di antara net. Selalu waspada lawan.",
    spriteY: 48,
  },
  wolf: {
    name: "Rally Wolf",
    emoji: "🐺",
    special: "Awoo!",
    accent: "#94a3b8",
    description: "Serigala dengan insting kompetitif. Siap berburu kemenangan di setiap game.",
    spriteY: 384,
  },
  cobra: {
    name: "Smash Cobra",
    emoji: "🐍",
    special: "Hiss!",
    accent: "#f87171",
    description: "Kobra legendaris dengan pukulan mematikan. Konon muncul saat kamu menang rubber set.",
    spriteY: 96,
  },
} as const;

export type PetKey = keyof typeof PETS;
export const PET_KEYS = Object.keys(PETS) as PetKey[];

/**
 * Payload lama tetap dikenali supaya koleksi member yang sudah terlanjur
 * membeli pet versi sebelumnya tidak hilang setelah sprite diganti.
 */
const LEGACY_PET_ALIASES: Record<string, PetKey> = {
  chick: "pigeon",
  cat: "mouse",
  fox: "wolf",
  dragon: "cobra",
};

export function resolvePetKey(value: string | null | undefined): PetKey | null {
  if (!value) return null;
  if (Object.prototype.hasOwnProperty.call(PETS, value)) return value as PetKey;
  return LEGACY_PET_ALIASES[value] ?? null;
}

export function isPetKey(value: string | null | undefined): value is PetKey {
  return Boolean(value && Object.prototype.hasOwnProperty.call(PETS, value));
}

export function isKnownPet(value: string | null | undefined): boolean {
  return resolvePetKey(value) !== null;
}

export function getPet(value: string | null | undefined) {
  const key = resolvePetKey(value);
  if (key) return { key, ...PETS[key] };
  return {
    key: "custom" as const,
    name: "Pet",
    emoji: value || "🐾",
    special: "Hai!",
    accent: "#c9ff4a",
    description: "Pet custom.",
    spriteY: null,
  };
}
