export type PetSheet = {
  src: string;
  width: number;
  height: number;
  frameWidth?: number;
  frameHeight?: number;
};

export type PetVariant =
  | {
      kind: "sheet";
      name: string;
      x: number;
      y: number;
      frames?: number;
      filter?: string;
      sheet?: PetSheet;
    }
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
 * Axolotl punya satu spritesheet per warna. Baris ke-12 (y = 192) adalah
 * walk cycle 4 frame yang menghadap kanan, sama seperti pose pet lain.
 */
const AXOLOTL_FRAME_SIZE = 16;
const AXOLOTL_WALK_ROW = 12 * AXOLOTL_FRAME_SIZE;
const AXOLOTL_SHEET_WIDTH = 128;
const AXOLOTL_SHEET_HEIGHT = 256;

function axolotlVariant(name: string, file: string): PetVariant {
  return {
    kind: "sheet",
    name,
    x: 0,
    y: AXOLOTL_WALK_ROW,
    sheet: {
      src: `/pets/axolotl/${file}.png`,
      width: AXOLOTL_SHEET_WIDTH,
      height: AXOLOTL_SHEET_HEIGHT,
      frameWidth: AXOLOTL_FRAME_SIZE,
      frameHeight: AXOLOTL_FRAME_SIZE,
    },
  };
}

const FOX_FRAME_SIZE = 32;
const FOX_RUN_ROW = 2 * FOX_FRAME_SIZE;
const FOX_SHEET_WIDTH = 448;
const FOX_SHEET_HEIGHT = 224;

/**
 * Hanya pet yang punya frame animasi (jalan/terbang/merayap) yang masuk
 * katalog. Item gambar statis tidak dijual karena cuma bisa bob, bukan
 * benar-benar bergerak.
 */
export const PETS = {
  bird: {
    name: "Bird",
    emoji: "🐦",
    special: "Chirp!",
    accent: "#93c5fd",
    description:
      "Paket burung animasi: pigeon, flying pigeon, seagull, dan flying seagull. Semua punya frame gerak.",
    variants: [
      { kind: "sheet", name: "Pigeon", x: 0, y: 240 },
      { kind: "sheet", name: "Flying Pigeon", x: 64, y: 240 },
      { kind: "sheet", name: "Seagull", x: 128, y: 240 },
      { kind: "sheet", name: "Flying Seagull", x: 192, y: 240 },
    ],
  },
  dog: {
    name: "Dog",
    emoji: "🐶",
    special: "Woof!",
    accent: "#f59e0b",
    description:
      "6 varian anjing dengan walk cycle: husky, malamute, shiba, akita, samoyed, dan black lab.",
    variants: [
      { kind: "sheet", name: "Husky", x: 0, y: 384 },
      { kind: "sheet", name: "Malamute", x: 64, y: 384 },
      { kind: "sheet", name: "Shiba", x: 128, y: 384 },
      { kind: "sheet", name: "Akita", x: 192, y: 384 },
      { kind: "sheet", name: "Samoyed", x: 0, y: 432 },
      { kind: "sheet", name: "Black Lab", x: 64, y: 432 },
    ],
  },
  snake: {
    name: "Snake",
    emoji: "🐍",
    special: "Hiss!",
    accent: "#34d399",
    description:
      "8 varian ular animasi: green python, emerald snake, lime snake, orange python, red cobra, crimson cobra, blue cobra, dan white cobra.",
    variants: [
      { kind: "sheet", name: "Green Python", x: 0, y: 0 },
      { kind: "sheet", name: "Emerald Snake", x: 64, y: 0 },
      { kind: "sheet", name: "Lime Snake", x: 128, y: 0 },
      { kind: "sheet", name: "Orange Python", x: 192, y: 0 },
      { kind: "sheet", name: "Red Cobra", x: 0, y: 96 },
      { kind: "sheet", name: "Crimson Cobra", x: 64, y: 96 },
      { kind: "sheet", name: "Blue Cobra", x: 128, y: 96 },
      { kind: "sheet", name: "White Cobra", x: 192, y: 96 },
    ],
  },
  mouse: {
    name: "Mouse",
    emoji: "🐭",
    special: "Squeak!",
    accent: "#d6b48a",
    description:
      "4 varian mouse animasi: brown mouse, field mouse, dark mouse, dan night mouse. Semua full-body dengan walk cycle.",
    variants: [
      { kind: "sheet", name: "Brown Mouse", x: 0, y: 48 },
      {
        kind: "sheet",
        name: "Field Mouse",
        x: 0,
        y: 48,
        filter: "hue-rotate(18deg) saturate(0.7) brightness(1.08)",
      },
      {
        kind: "sheet",
        name: "Dark Mouse",
        x: 0,
        y: 48,
        filter: "grayscale(1) brightness(0.55)",
      },
      {
        kind: "sheet",
        name: "Night Mouse",
        x: 0,
        y: 48,
        filter: "hue-rotate(195deg) saturate(0.8) brightness(0.7)",
      },
    ],
  },
  bear: {
    name: "Bear",
    emoji: "🐻",
    special: "Growl!",
    accent: "#b45309",
    description: "3 varian bear animasi: brown bear, cinnamon bear, dan black bear.",
    variants: [
      { kind: "sheet", name: "Brown Bear", x: 0, y: 288 },
      { kind: "sheet", name: "Cinnamon Bear", x: 64, y: 288 },
      { kind: "sheet", name: "Black Bear", x: 128, y: 288 },
    ],
  },
  sheep: {
    name: "Sheep",
    emoji: "🐑",
    special: "Baa!",
    accent: "#e5e7eb",
    description: "2 varian sheep animasi: cloud sheep dan tan sheep.",
    variants: [
      { kind: "sheet", name: "Cloud Sheep", x: 0, y: 336 },
      { kind: "sheet", name: "Tan Sheep", x: 64, y: 336 },
    ],
  },
  axolotl: {
    name: "Axolotl",
    emoji: "🦎",
    special: "Blub!",
    accent: "#f9a8d4",
    description:
      "16 varian axolotl warna-warni dengan walk cycle: pink, albino, black, blue, brown, dan masih banyak lagi.",
    variants: [
      axolotlVariant("Pink", "pink"),
      axolotlVariant("Rose Pink", "rose-pink"),
      axolotlVariant("Albino", "albino"),
      axolotlVariant("Black", "black"),
      axolotlVariant("Blue", "blue"),
      axolotlVariant("Steel Blue", "steel-blue"),
      axolotlVariant("Brown", "brown"),
      axolotlVariant("Dark Orange", "dark-orange"),
      axolotlVariant("Dark Purple", "dark-purple"),
      axolotlVariant("Greyscale", "greyscale"),
      axolotlVariant("Red", "red"),
      axolotlVariant("Retro Green", "retro-green"),
      axolotlVariant("Swamp Green", "swamp-green"),
      axolotlVariant("Tan", "tan"),
      axolotlVariant("Yellow", "yellow"),
      axolotlVariant("Yellow Green", "yellow-green"),
    ],
  },
  fox: {
    name: "Fox",
    emoji: "🦊",
    special: "Yip!",
    accent: "#f97316",
    description: "Fox pixel-art dengan animasi lari 8 frame.",
    variants: [
      {
        kind: "sheet",
        name: "Classic",
        x: 0,
        y: FOX_RUN_ROW,
        frames: 8,
        sheet: {
          src: "/pets/fox/fox-spritesheet.png",
          width: FOX_SHEET_WIDTH,
          height: FOX_SHEET_HEIGHT,
          frameWidth: FOX_FRAME_SIZE,
          frameHeight: FOX_FRAME_SIZE,
        },
      },
    ],
  },
} as const satisfies Record<string, PetSpecies>;

export type PetKey = keyof typeof PETS;
export const PET_KEYS = Object.keys(PETS) as PetKey[];

const FLYING_PET_KEYS = new Set<PetKey>(["bird"]);

export function isFlyingPet(value: string | null | undefined): boolean {
  const key = resolvePetKey(value);
  return key ? FLYING_PET_KEYS.has(key) : false;
}

/**
 * Di Pet Jungle, burung selalu memakai frame terbang walau skin yang dipilih
 * adalah pigeon/seagull versi jalan.
 */
export function getFlyingVariantIndex(key: PetKey, index: number): number {
  if (key !== "bird") return index;
  const chosen = PETS.bird.variants[index];
  if (!chosen) return index;
  if (chosen.name === "Pigeon") return 1;
  if (chosen.name === "Seagull") return 3;
  return index;
}

/**
 * Payload lama tetap dikenali supaya koleksi member yang sudah terlanjur
 * membeli pet versi sebelumnya tidak hilang setelah katalog dirapikan.
 */
const LEGACY_PET_ALIASES: Record<string, PetKey> = {
  chick: "bird",
  pigeon: "bird",
  seagull: "bird",
  eagle: "bird",
  dodo: "bird",
  penguin: "bird",
  parrot: "bird",
  cockatoo: "bird",
  owl: "bird",
  duck: "bird",
  rooster: "bird",
  cat: "mouse",
  capybara: "mouse",
  wolf: "dog",
  fox: "dog",
  corgi: "dog",
  cobra: "snake",
  dragon: "snake",
  monkey: "bear",
  gorilla: "bear",
  chimpanzee: "bear",
  moose: "bear",
  mammoth: "bear",
  aquatic: "snake",
  critters: "mouse",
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
