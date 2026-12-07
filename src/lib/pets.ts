export type PetVariant =
  | { kind: "sheet"; name: string; x: number; y: number }
  | { kind: "image"; name: string; src: string };

export type PetSpecies = {
  name: string;
  emoji: string;
  special: string;
  accent: string;
  description: string;
  variants: readonly PetVariant[];
};

/**
 * Satu item toko = satu spesies. Semua varian di dalamnya otomatis ikut
 * saat member membeli, jadi tidak ada item terpisah untuk tiap warna/breed.
 */
export const PETS = {
  bird: {
    name: "Bird",
    emoji: "🐦",
    special: "Chirp!",
    accent: "#93c5fd",
    description: "Semua varian burung: pigeon, seagull, parrot, cockatoo, dan eagle. Beli sekali, semua varian ikut.",
    variants: [
      { kind: "sheet", name: "Pigeon", x: 0, y: 240 },
      { kind: "sheet", name: "Seagull", x: 128, y: 240 },
      { kind: "image", name: "Parrot", src: "/pets/cute/parrot.png" },
      { kind: "image", name: "Cockatoo", src: "/pets/cute/cockatoo.png" },
      { kind: "image", name: "Eagle", src: "/pets/cute/eagle.png" },
    ],
  },
  cat: {
    name: "Cat",
    emoji: "🐱",
    special: "Meow!",
    accent: "#fb923c",
    description: "Semua varian kucing: orange, calico, dan siamese. Beli sekali, semua varian ikut.",
    variants: [
      { kind: "image", name: "Orange Cat", src: "/pets/cute/cat-orange.png" },
      { kind: "image", name: "Calico Cat", src: "/pets/cute/cat-calico.png" },
      { kind: "image", name: "Siamese Cat", src: "/pets/cute/cat-siamese.png" },
    ],
  },
  dog: {
    name: "Dog",
    emoji: "🐶",
    special: "Woof!",
    accent: "#f59e0b",
    description: "Semua varian anjing: husky, black lab, shiba, dan corgi. Beli sekali, semua varian ikut.",
    variants: [
      { kind: "sheet", name: "Husky", x: 0, y: 384 },
      { kind: "sheet", name: "Black Lab", x: 64, y: 384 },
      { kind: "sheet", name: "Shiba", x: 128, y: 384 },
      { kind: "image", name: "Corgi", src: "/pets/cute/corgi.png" },
    ],
  },
  snake: {
    name: "Snake",
    emoji: "🐍",
    special: "Hiss!",
    accent: "#34d399",
    description: "Semua varian ular: green python, red cobra, dan blue cobra. Beli sekali, semua varian ikut.",
    variants: [
      { kind: "sheet", name: "Green Python", x: 0, y: 0 },
      { kind: "sheet", name: "Red Cobra", x: 0, y: 96 },
      { kind: "sheet", name: "Blue Cobra", x: 128, y: 96 },
    ],
  },
  monkey: {
    name: "Monkey",
    emoji: "🐵",
    special: "Ooh ooh!",
    accent: "#a78bfa",
    description: "Semua varian monyet: monkey, gorilla, dan chimpanzee. Beli sekali, semua varian ikut.",
    variants: [
      { kind: "image", name: "Monkey", src: "/pets/cute/monkey.png" },
      { kind: "image", name: "Gorilla", src: "/pets/cute/monkey-gorilla.png" },
      { kind: "image", name: "Chimpanzee", src: "/pets/cute/monkey-chimp.png" },
    ],
  },
  capybara: {
    name: "Capybara",
    emoji: "🦫",
    special: "Purr!",
    accent: "#d6b48a",
    description: "Capybara paling santai di klub, dengan varian brown dan albino. Beli sekali, semua varian ikut.",
    variants: [
      { kind: "image", name: "Brown Capybara", src: "/pets/cute/capybara.png" },
      { kind: "image", name: "Albino Capybara", src: "/pets/cute/capybara-albino.png" },
    ],
  },
} as const satisfies Record<string, PetSpecies>;

export type PetKey = keyof typeof PETS;
export const PET_KEYS = Object.keys(PETS) as PetKey[];

/**
 * Payload lama tetap dikenali supaya koleksi member yang sudah terlanjur
 * membeli pet versi sebelumnya tidak hilang setelah spesies digabung.
 */
const LEGACY_PET_ALIASES: Record<string, PetKey> = {
  chick: "bird",
  pigeon: "bird",
  seagull: "bird",
  mouse: "cat",
  wolf: "dog",
  fox: "dog",
  cobra: "snake",
  dragon: "snake",
};

export function resolvePetKey(value: string | null | undefined): PetKey | null {
  if (!value) return null;
  if (Object.prototype.hasOwnProperty.call(PETS, value)) return value as PetKey;
  return LEGACY_PET_ALIASES[value] ?? null;
}

export function isPetKey(value: string | null | undefined): value is PetKey {
  return Boolean(value && Object.prototype.hasOwnProperty.call(PETS, value));
}

export function petVariantIndex(
  count: number,
  seed?: string | number | null,
  variant?: number | null,
) {
  if (count <= 0) return 0;
  if (variant !== null && variant !== undefined && Number.isFinite(variant)) {
    return ((Math.floor(variant) % count) + count) % count;
  }
  if (seed === null || seed === undefined || seed === "") return 0;
  const value = String(seed);
  let hash = 0;
  for (let index = 0; index < value.length; index++) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash % count;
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
    variants: [] as PetVariant[],
  };
}
