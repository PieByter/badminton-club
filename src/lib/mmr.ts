export function expectedScore(rating: number, opponentRating: number) {
  return 1 / (1 + 10 ** ((opponentRating - rating) / 400));
}

export type MmrPlayer = { userId: number; rating: number };

export type MmrResult = {
  userId: number;
  before: number;
  after: number;
  delta: number;
};

export function calculateMmr(
  team1: MmrPlayer[],
  team2: MmrPlayer[],
  winnerTeam: 1 | 2,
  format: "singles" | "doubles",
): MmrResult[] {
  const k = format === "singles" ? 32 : 24;
  const avg1 = team1.reduce((sum, p) => sum + p.rating, 0) / team1.length;
  const avg2 = team2.reduce((sum, p) => sum + p.rating, 0) / team2.length;

  const results: MmrResult[] = [];
  for (const [team, players, opponentAvg] of [
    [1, team1, avg2],
    [2, team2, avg1],
  ] as const) {
    const actual = winnerTeam === team ? 1 : 0;
    for (const player of players) {
      const expected = expectedScore(player.rating, opponentAvg);
      let delta = Math.round(k * (actual - expected));
      if (actual === 1) delta = Math.max(1, delta);
      if (actual === 0) delta = Math.min(-1, delta);
      const after = Math.max(100, player.rating + delta);
      results.push({ userId: player.userId, before: player.rating, after, delta: after - player.rating });
    }
  }
  return results;
}
