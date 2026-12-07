type RoundLike = {
  id: number;
  assignments: Array<{ court_no: number }>;
};

/**
 * Nomor game dihitung berurutan dari lapangan yang terisi.
 * Contoh: Babak 1 Lap.1 = Game 1, Babak 1 Lap.2 = Game 2,
 * Babak 2 Lap.1 = Game 3, dst.
 */
export function getGameNumberMap(rounds: RoundLike[], courtCount: number): Map<string, number> {
  const map = new Map<string, number>();
  let gameNo = 0;

  for (const round of rounds) {
    for (let courtNo = 1; courtNo <= courtCount; courtNo += 1) {
      const filled = round.assignments.some((assignment) => assignment.court_no === courtNo);
      if (!filled) continue;
      gameNo += 1;
      map.set(`${round.id}-${courtNo}`, gameNo);
    }
  }

  return map;
}
