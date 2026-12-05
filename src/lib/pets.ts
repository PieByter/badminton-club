export const PETS = {
  chick: {
    name: "Shuttle Chick",
    emoji: "🐥",
    special: "Chirp!",
    accent: "#facc15",
    description: "Anak shuttlecock yang selalu ikut ke lapangan.",
  },
  cat: {
    name: "Court Cat",
    emoji: "🐱",
    special: "Meow!",
    accent: "#fb923c",
    description: "Kucing santai yang suka mengawasi rally dari pinggir court.",
  },
  fox: {
    name: "Feather Fox",
    emoji: "🦊",
    special: "Yip!",
    accent: "#fb7185",
    description: "Rubah lincah dengan insting kompetitif tinggi.",
  },
  dragon: {
    name: "Smash Dragon",
    emoji: "🐉",
    special: "Rawr!",
    accent: "#34d399",
    description: "Naga kecil yang muncul saat kamu menang rubber set.",
  },
} as const;

export type PetKey = keyof typeof PETS;
export const PET_KEYS = Object.keys(PETS) as PetKey[];

export function isPetKey(value: string | null | undefined): value is PetKey {
  return Boolean(value && value in PETS);
}

export function getPet(value: string | null | undefined) {
  if (isPetKey(value)) return { key: value, ...PETS[value] };
  return {
    key: "custom",
    name: "Pet",
    emoji: value || "🐾",
    special: "Hai!",
    accent: "#c9ff4a",
    description: "Pet custom.",
  };
}
