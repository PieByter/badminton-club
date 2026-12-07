export type PetVariant =
  | { kind: "sheet"; name: string; x: number; y: number; filter?: string }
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
    description:
      "Paket burung: pigeon, flying pigeon, city pigeon, seagull, flying seagull, parrot, cockatoo, owl, duck, sleeping duck, dan rooster. Satu pembelian untuk semua varian.",
    variants: [
      { kind: "sheet", name: "Pigeon", x: 0, y: 240 },
      { kind: "sheet", name: "Flying Pigeon", x: 64, y: 240 },
      { kind: "sheet", name: "Seagull", x: 128, y: 240 },
      { kind: "sheet", name: "Flying Seagull", x: 192, y: 240 },
      { kind: "image", name: "Parrot", src: "/pets/cute/parrot.png" },
      { kind: "image", name: "Cockatoo", src: "/pets/cute/cockatoo.png" },
      { kind: "image", name: "Owl", src: "/pets/cute/owl.png" },
      { kind: "image", name: "Duck", src: "/pets/cute/duck.png" },
      { kind: "image", name: "Sleeping Duck", src: "/pets/cute/duck-sleeping.png" },
      { kind: "image", name: "Rooster", src: "/pets/cute/rooster.png" },
      { kind: "image", name: "City Pigeon", src: "/pets/cute/pigeon-cute.png" },
    ],
  },
  eagle: {
    name: "Eagle",
    emoji: "🦅",
    special: "Scree!",
    accent: "#fbbf24",
    description: "Eagle solo dengan wingspan lebar. Burung pemangsa untuk kolektor serius.",
    variants: [{ kind: "image", name: "Eagle", src: "/pets/cute/eagle.png" }],
  },
  dodo: {
    name: "Dodo",
    emoji: "🦤",
    special: "Dodo!",
    accent: "#fca5a5",
    description: "Dodo langka yang comeback dari kepunahan. Santai, bulat, dan susah dilupakan.",
    variants: [{ kind: "image", name: "Dodo", src: "/pets/cute/dodo.png" }],
  },
  penguin: {
    name: "Penguin",
    emoji: "🐧",
    special: "Squawk!",
    accent: "#38bdf8",
    description: "Penguin solo: tidak bisa terbang, tapi footwork-nya rapi di court. Item uncommon.",
    variants: [{ kind: "image", name: "Penguin", src: "/pets/cute/penguin.png" }],
  },
  cat: {
    name: "Cat",
    emoji: "🐱",
    special: "Meow!",
    accent: "#fb923c",
    description: "Semua varian kucing: orange, calico, siamese, round calico, dan sleeping cat.",
    variants: [
      { kind: "image", name: "Orange Cat", src: "/pets/cute/cat-orange.png" },
      { kind: "image", name: "Calico Cat", src: "/pets/cute/cat-calico.png" },
      { kind: "image", name: "Siamese Cat", src: "/pets/cute/cat-siamese.png" },
      { kind: "image", name: "Round Calico", src: "/pets/cute/cat-round-calico.png" },
      { kind: "image", name: "Sleeping Cat", src: "/pets/cute/cat-sleeping.png" },
    ],
  },
  dog: {
    name: "Dog",
    emoji: "🐶",
    special: "Woof!",
    accent: "#f59e0b",
    description: "6 varian anjing: husky, malamute, shiba, akita, samoyed, dan black lab.",
    variants: [
      { kind: "sheet", name: "Husky", x: 0, y: 384 },
      { kind: "sheet", name: "Malamute", x: 64, y: 384 },
      { kind: "sheet", name: "Shiba", x: 128, y: 384 },
      { kind: "sheet", name: "Akita", x: 192, y: 384 },
      { kind: "sheet", name: "Samoyed", x: 0, y: 432 },
      { kind: "sheet", name: "Black Lab", x: 64, y: 432 },
    ],
  },
  corgi: {
    name: "Corgi",
    emoji: "🐕",
    special: "Yip!",
    accent: "#fbbf24",
    description: "Corgi solo: kaki pendek, semangat tinggi. Item epic terpisah dari paket Dog.",
    variants: [{ kind: "image", name: "Corgi", src: "/pets/cute/corgi.png" }],
  },
  snake: {
    name: "Snake",
    emoji: "🐍",
    special: "Hiss!",
    accent: "#34d399",
    description: "9 varian ular: green python, emerald snake, lime snake, orange python, red cobra, crimson cobra, blue cobra, white cobra, dan coiled snake.",
    variants: [
      { kind: "sheet", name: "Green Python", x: 0, y: 0 },
      { kind: "sheet", name: "Emerald Snake", x: 64, y: 0 },
      { kind: "sheet", name: "Lime Snake", x: 128, y: 0 },
      { kind: "sheet", name: "Orange Python", x: 192, y: 0 },
      { kind: "sheet", name: "Red Cobra", x: 0, y: 96 },
      { kind: "sheet", name: "Crimson Cobra", x: 64, y: 96 },
      { kind: "sheet", name: "Blue Cobra", x: 128, y: 96 },
      { kind: "sheet", name: "White Cobra", x: 192, y: 96 },
      { kind: "image", name: "Coiled Snake", src: "/pets/cute/snake-cute.png" },
    ],
  },
  monkey: {
    name: "Monkey",
    emoji: "🐵",
    special: "Ooh ooh!",
    accent: "#a78bfa",
    description: "Semua varian monyet: monkey, gorilla, dan chimpanzee.",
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
    description: "Capybara paling santai di klub, dengan varian brown dan albino.",
    variants: [
      { kind: "image", name: "Brown Capybara", src: "/pets/cute/capybara.png" },
      { kind: "image", name: "Albino Capybara", src: "/pets/cute/capybara-albino.png" },
    ],
  },
  mouse: {
    name: "Mouse",
    emoji: "🐭",
    special: "Squeak!",
    accent: "#d6b48a",
    description: "4 varian mouse: brown mouse, field mouse, dark mouse, dan night mouse.",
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
    description: "3 varian bear: brown bear, cinnamon bear, dan black bear.",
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
    description: "Cloud sheep, tan sheep, dan fluffy sheep. Tiga varian bulu untuk dipilih.",
    variants: [
      { kind: "sheet", name: "Cloud Sheep", x: 0, y: 336 },
      { kind: "sheet", name: "Tan Sheep", x: 64, y: 336 },
      { kind: "image", name: "Fluffy Sheep", src: "/pets/cute/sheep-cute.png" },
    ],
  },
  moose: {
    name: "Moose",
    emoji: "🦌",
    special: "Honk!",
    accent: "#a16207",
    description: "Moose solo dengan tanduk besar. Item uncommon untuk kolektor wildlife.",
    variants: [{ kind: "image", name: "Moose", src: "/pets/cute/moose.png" }],
  },
  aquatic: {
    name: "Aquatic",
    emoji: "🐟",
    special: "Blub!",
    accent: "#22d3ee",
    description: "Koi, clownfish, whale, crab, frog, dan alligator. Satu paket untuk semua yang hidup di air.",
    variants: [
      { kind: "image", name: "Koi", src: "/pets/cute/koi.png" },
      { kind: "image", name: "Clownfish", src: "/pets/cute/clownfish.png" },
      { kind: "image", name: "Whale", src: "/pets/cute/whale.png" },
      { kind: "image", name: "Crab", src: "/pets/cute/crab.png" },
      { kind: "image", name: "Frog", src: "/pets/cute/frog.png" },
      { kind: "image", name: "Alligator", src: "/pets/cute/alligator.png" },
    ],
  },
  critters: {
    name: "Critters",
    emoji: "🐾",
    special: "Squeak!",
    accent: "#f472b6",
    description: "Raccoon, squirrel, tiger cub, bee, bumblebee, ox, buffalo, dan alpaca. Paket critters lengkap.",
    variants: [
      { kind: "image", name: "Raccoon", src: "/pets/cute/raccoon.png" },
      { kind: "image", name: "Squirrel", src: "/pets/cute/squirrel.png" },
      { kind: "image", name: "Tiger Cub", src: "/pets/cute/tiger-cub.png" },
      { kind: "image", name: "Bee", src: "/pets/cute/bee.png" },
      { kind: "image", name: "Bumblebee", src: "/pets/cute/bumblebee.png" },
      { kind: "image", name: "Ox", src: "/pets/cute/ox.png" },
      { kind: "image", name: "Buffalo", src: "/pets/cute/buffalo.png" },
      { kind: "image", name: "Alpaca", src: "/pets/cute/alpaca.png" },
    ],
  },
  mammoth: {
    name: "Mammoth",
    emoji: "🦣",
    special: "Trumpet!",
    accent: "#a16207",
    description: "Mammoth dari zaman es. Besar, berbulu, dan tidak mau kalah di net. Item uncommon.",
    variants: [{ kind: "image", name: "Mammoth", src: "/pets/cute/mammoth.png" }],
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
  mouse: "mouse",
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
