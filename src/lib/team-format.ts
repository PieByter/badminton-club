export type TeamSlotType = "ms" | "ws" | "md" | "wd" | "xd";

export type TeamFormatSlot = {
  label: string;
  type: TeamSlotType;
  level: string;
};

export type TeamFormatQuota = {
  male: number;
  female: number;
  total: number;
};

export const GENDER_LABELS: Record<string, string> = {
  male: "Putra",
  female: "Putri",
  unknown: "Belum diisi",
};

export const TEAM_SLOT_TYPE_LABELS: Record<TeamSlotType, string> = {
  ms: "Tunggal putra",
  ws: "Tunggal putri",
  md: "Ganda putra",
  wd: "Ganda putri",
  xd: "Ganda campuran",
};

export const TEAM_SLOT_TYPES = Object.keys(TEAM_SLOT_TYPE_LABELS) as TeamSlotType[];

export const TEAM_FORMAT_PRESETS: Array<{
  id: string;
  name: string;
  description: string;
  slots: TeamFormatSlot[];
}> = [
  {
    id: "liga-5-match",
    name: "Liga 5 Match",
    description: "3 ganda putra (level A/B/C), 1 ganda campuran, 1 ganda putri — 7 putra + 3 putri.",
    slots: [
      { label: "Ganda Putra A", type: "md", level: "A" },
      { label: "Ganda Putra B", type: "md", level: "B" },
      { label: "Ganda Putra C", type: "md", level: "C" },
      { label: "Ganda Campuran", type: "xd", level: "Open" },
      { label: "Ganda Putri", type: "wd", level: "Open" },
    ],
  },
  {
    id: "tiga-ganda-putra",
    name: "3 Ganda Putra",
    description: "Tiga partai ganda putra, cocok untuk liga putra — 6 putra.",
    slots: [
      { label: "Ganda Putra A", type: "md", level: "A" },
      { label: "Ganda Putra B", type: "md", level: "B" },
      { label: "Ganda Putra C", type: "md", level: "C" },
    ],
  },
  {
    id: "dua-md-xd",
    name: "2 Ganda Putra + Campuran",
    description: "Dua ganda putra dan satu ganda campuran — 5 putra + 1 putri.",
    slots: [
      { label: "Ganda Putra A", type: "md", level: "A" },
      { label: "Ganda Putra B", type: "md", level: "B" },
      { label: "Ganda Campuran", type: "xd", level: "Open" },
    ],
  },
  {
    id: "tiga-partai-campuran",
    name: "3 Partai Campuran",
    description: "Ganda putra, ganda putri, dan ganda campuran — 3 putra + 3 putri.",
    slots: [
      { label: "Ganda Putra", type: "md", level: "Open" },
      { label: "Ganda Putri", type: "wd", level: "Open" },
      { label: "Ganda Campuran", type: "xd", level: "Open" },
    ],
  },
  {
    id: "liga-4-match",
    name: "Liga 4 Match",
    description: "2 ganda putra, 1 ganda campuran, 1 ganda putri — 5 putra + 3 putri.",
    slots: [
      { label: "Ganda Putra A", type: "md", level: "A" },
      { label: "Ganda Putra B", type: "md", level: "B" },
      { label: "Ganda Campuran", type: "xd", level: "Open" },
      { label: "Ganda Putri", type: "wd", level: "Open" },
    ],
  },
];

export const DEFAULT_TEAM_FORMAT: TeamFormatSlot[] = TEAM_FORMAT_PRESETS[0].slots;

export function slotQuota(type: TeamSlotType): { male: number; female: number } {
  if (type === "ms") return { male: 1, female: 0 };
  if (type === "ws") return { male: 0, female: 1 };
  if (type === "md") return { male: 2, female: 0 };
  if (type === "wd") return { male: 0, female: 2 };
  return { male: 1, female: 1 };
}

export function parseTeamFormat(raw: string | null | undefined): TeamFormatSlot[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const type = TEAM_SLOT_TYPES.includes(item.type) ? (item.type as TeamSlotType) : null;
        if (!type) return [];
        const label = typeof item.label === "string" ? item.label.trim().slice(0, 40) : "";
        const level = typeof item.level === "string" ? item.level.trim().slice(0, 12) : "";
        return [{ label: label || TEAM_SLOT_TYPE_LABELS[type], type, level }];
      })
      .slice(0, 20);
  } catch {
    return [];
  }
}

export function serializeTeamFormat(slots: TeamFormatSlot[]): string {
  return JSON.stringify(
    slots.map((slot) => ({
      label: slot.label.trim().slice(0, 40) || TEAM_SLOT_TYPE_LABELS[slot.type],
      type: slot.type,
      level: slot.level.trim().slice(0, 12),
    })),
  );
}

export function teamFormatQuota(slots: TeamFormatSlot[]): TeamFormatQuota {
  return slots.reduce<TeamFormatQuota>(
    (quota, slot) => {
      const counts = slotQuota(slot.type);
      quota.male += counts.male;
      quota.female += counts.female;
      quota.total += counts.male + counts.female;
      return quota;
    },
    { male: 0, female: 0, total: 0 },
  );
}

export function describeTeamFormat(slots: TeamFormatSlot[]): string {
  if (slots.length === 0) return "Belum ada susunan match";
  return slots.map((slot) => `${slot.label}${slot.level ? ` (${slot.level})` : ""}`).join(" · ");
}
