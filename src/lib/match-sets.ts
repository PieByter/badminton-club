export type MatchSet = {
  a: number;
  b: number;
};

export function parseMatchSets(raw: string | null | undefined): MatchSet[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const a = Number(item.a);
        const b = Number(item.b);
        if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || a > 99 || b < 0 || b > 99) {
          return [];
        }
        return [{ a, b }];
      })
      .slice(0, 5);
  } catch {
    return [];
  }
}

export function serializeMatchSets(sets: MatchSet[]): string {
  return sets.length > 0 ? JSON.stringify(sets) : "";
}

export function countSetWins(sets: MatchSet[]): { a: number; b: number } {
  return sets.reduce(
    (wins, set) => {
      if (set.a > set.b) wins.a += 1;
      else if (set.b > set.a) wins.b += 1;
      return wins;
    },
    { a: 0, b: 0 },
  );
}
