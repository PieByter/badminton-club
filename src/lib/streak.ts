export const STREAK_MILESTONES = [5, 10, 20, 30, 50] as const;

export const STREAK_LABELS = ["Ember", "On Fire", "Blazing", "Inferno", "Wildfire", "Eternal Flame"];

export function streakTier(streak: number) {
  if (streak >= 50) return 5;
  if (streak >= 30) return 4;
  if (streak >= 20) return 3;
  if (streak >= 10) return 2;
  if (streak >= 5) return 1;
  return 0;
}

export function nextStreakMilestone(streak: number): number | null {
  return STREAK_MILESTONES.find((milestone) => streak < milestone) ?? null;
}
