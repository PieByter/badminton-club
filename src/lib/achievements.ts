import "server-only";
import { db } from "./db";

export type StreakInfo = {
  current: number;
  best: number;
};

export type PlayerProgress = {
  attended: number;
  currentStreak: number;
  bestStreak: number;
  lastAttendedDate: string | null;
  matches: number;
  wins: number;
  currentWinStreak: number;
  bestWinStreak: number;
  uniquePartners: number;
  upsetWins: number;
  mmrGained: number;
  mmr: number;
};

export type AchievementCategory = "attendance" | "streak" | "match" | "upset" | "social" | "mmr" | "level";

export type Achievement = {
  id: string;
  name: string;
  description: string;
  emoji: string;
  category: AchievementCategory;
  target: number;
  value: number;
  progress: number;
  unlocked: boolean;
};

function toUtcDate(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

function weekStart(date: string) {
  const value = toUtcDate(date);
  const day = value.getUTCDay();
  const diff = (day + 6) % 7; // Senin sebagai awal minggu
  value.setUTCDate(value.getUTCDate() - diff);
  return value.toISOString().slice(0, 10);
}

function addDays(date: string, days: number) {
  const value = toUtcDate(date);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function dayDiff(a: string, b: string) {
  return Math.round((toUtcDate(a).getTime() - toUtcDate(b).getTime()) / 86_400_000);
}

export function calculateStreak(dates: string[]): StreakInfo {
  const weeks = [...new Set(dates.map(weekStart))].sort();
  if (weeks.length === 0) return { current: 0, best: 0 };

  let best = 1;
  let run = 1;
  for (let index = 1; index < weeks.length; index += 1) {
    if (dayDiff(weeks[index], weeks[index - 1]) === 7) {
      run += 1;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
  }

  const set = new Set(weeks);
  const today = new Date().toISOString().slice(0, 10);
  let cursor = weekStart(today);
  if (!set.has(cursor)) cursor = addDays(cursor, -7);

  let current = 0;
  while (set.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -7);
  }

  return { current, best };
}

export function getAttendanceDatesForUsers(userIds: number[]): Map<number, string[]> {
  const map = new Map<number, string[]>();
  if (userIds.length === 0) return map;
  const placeholders = userIds.map(() => "?").join(",");
  const rows = db
    .prepare(
      `SELECT sp.user_id, ps.date
       FROM session_players sp
       JOIN play_sessions ps ON ps.id = sp.session_id
       WHERE sp.status = 'attended' AND sp.user_id IN (${placeholders})
       ORDER BY ps.date ASC`,
    )
    .all(...userIds) as unknown as { user_id: number; date: string }[];

  for (const row of rows) {
    const dates = map.get(row.user_id) ?? [];
    dates.push(row.date);
    map.set(row.user_id, dates);
  }
  return map;
}

export function getStreaksForUsers(userIds: number[]): Map<number, StreakInfo> {
  const attendance = getAttendanceDatesForUsers(userIds);
  const map = new Map<number, StreakInfo>();
  for (const userId of userIds) {
    map.set(userId, calculateStreak(attendance.get(userId) ?? []));
  }
  return map;
}

export function getStreakForUser(userId: number): StreakInfo {
  return getStreaksForUsers([userId]).get(userId) ?? { current: 0, best: 0 };
}

export function getPlayerProgress(userId: number): PlayerProgress {
  const attendanceRows = db
    .prepare(
      `SELECT ps.date
       FROM session_players sp
       JOIN play_sessions ps ON ps.id = sp.session_id
       WHERE sp.user_id = ? AND sp.status = 'attended'
       ORDER BY ps.date ASC`,
    )
    .all(userId) as unknown as { date: string }[];
  const dates = attendanceRows.map((row) => row.date);
  const streak = calculateStreak(dates);

  const matches = db
    .prepare(
      `SELECT m.id, m.winner_team, m.played_at, me.team, me.mmr_before, me.delta,
              AVG(opp.mmr_before) AS opp_avg
       FROM matches m
       JOIN match_players me ON me.match_id = m.id AND me.user_id = ?
       JOIN match_players opp ON opp.match_id = m.id AND opp.team != me.team
       WHERE m.ranked = 1
       GROUP BY m.id
       ORDER BY m.played_at ASC, m.id ASC`,
    )
    .all(userId) as unknown as {
    id: number;
    winner_team: 1 | 2;
    played_at: string;
    team: 1 | 2;
    mmr_before: number;
    delta: number;
    opp_avg: number;
  }[];

  let wins = 0;
  let bestWinStreak = 0;
  let run = 0;
  let upsetWins = 0;
  let mmrGained = 0;

  for (const match of matches) {
    const won = match.winner_team === match.team;
    if (won) {
      wins += 1;
      run += 1;
      bestWinStreak = Math.max(bestWinStreak, run);
      if (match.mmr_before < match.opp_avg) upsetWins += 1;
    } else {
      run = 0;
    }
    if (match.delta > 0) mmrGained += match.delta;
  }

  let currentWinStreak = 0;
  for (let index = matches.length - 1; index >= 0; index -= 1) {
    if (matches[index].winner_team === matches[index].team) currentWinStreak += 1;
    else break;
  }

  const partner = db
    .prepare(
      `SELECT COUNT(DISTINCT partner.user_id) AS count
       FROM match_players me
       JOIN matches m ON m.id = me.match_id AND m.ranked = 1
       JOIN match_players partner
         ON partner.match_id = me.match_id
        AND partner.team = me.team
        AND partner.user_id != me.user_id
       WHERE me.user_id = ?`,
    )
    .get(userId) as { count: number };

  const user = db.prepare("SELECT mmr FROM users WHERE id = ?").get(userId) as { mmr: number } | undefined;

  return {
    attended: dates.length,
    currentStreak: streak.current,
    bestStreak: streak.best,
    lastAttendedDate: dates.length > 0 ? dates[dates.length - 1] : null,
    matches: matches.length,
    wins,
    currentWinStreak,
    bestWinStreak,
    uniquePartners: partner.count,
    upsetWins,
    mmrGained,
    mmr: user?.mmr ?? 1200,
  };
}

const DEFINITIONS: Array<{
  id: string;
  name: string;
  description: string;
  emoji: string;
  category: AchievementCategory;
  target: number;
  value: (progress: PlayerProgress) => number;
}> = [
  // Attendance
  { id: "attendance-1", name: "First Step", description: "Hadir di sesi pertamamu", emoji: "👟", category: "attendance", target: 1, value: (p) => p.attended },
  { id: "attendance-10", name: "Rajin Main", description: "Hadir di 10 sesi", emoji: "🗓️", category: "attendance", target: 10, value: (p) => p.attended },
  { id: "attendance-25", name: "Iron Member", description: "Hadir di 25 sesi", emoji: "🏋️", category: "attendance", target: 25, value: (p) => p.attended },
  { id: "attendance-50", name: "Half Century", description: "Hadir di 50 sesi", emoji: "🏆", category: "attendance", target: 50, value: (p) => p.attended },

  // Streak
  { id: "streak-5", name: "On Fire", description: "5 minggu berturut-turut hadir", emoji: "🔥", category: "streak", target: 5, value: (p) => p.bestStreak },
  { id: "streak-10", name: "Blazing", description: "10 minggu berturut-turut hadir", emoji: "🔥", category: "streak", target: 10, value: (p) => p.bestStreak },
  { id: "streak-20", name: "Inferno", description: "20 minggu berturut-turut hadir", emoji: "🔥", category: "streak", target: 20, value: (p) => p.bestStreak },
  { id: "streak-30", name: "Wildfire", description: "30 minggu berturut-turut hadir", emoji: "🔥", category: "streak", target: 30, value: (p) => p.bestStreak },
  { id: "streak-50", name: "Eternal Flame", description: "50 minggu berturut-turut hadir", emoji: "🔥", category: "streak", target: 50, value: (p) => p.bestStreak },

  // Matches & wins
  { id: "match-1", name: "First Rally", description: "Main match pertamamu", emoji: "🏸", category: "match", target: 1, value: (p) => p.matches },
  { id: "match-10", name: "Match Regular", description: "Main 10 match", emoji: "🎯", category: "match", target: 10, value: (p) => p.matches },
  { id: "match-25", name: "Match Machine", description: "Main 25 match", emoji: "⚔️", category: "match", target: 25, value: (p) => p.matches },
  { id: "wins-10", name: "Winning Habit", description: "Menang 10 match", emoji: "🏅", category: "match", target: 10, value: (p) => p.wins },
  { id: "winstreak-3", name: "Hot Hand", description: "Menang 3 match beruntun", emoji: "💫", category: "match", target: 3, value: (p) => p.bestWinStreak },
  { id: "winstreak-5", name: "On a Roll", description: "Menang 5 match beruntun", emoji: "🌟", category: "match", target: 5, value: (p) => p.bestWinStreak },

  // Upsets
  { id: "upset-1", name: "Giant Slayer", description: "Kalahkan lawan dengan MMR lebih tinggi", emoji: "🐉", category: "upset", target: 1, value: (p) => p.upsetWins },
  { id: "upset-5", name: "Giant Slayer III", description: "Kalahkan 5 lawan dengan MMR lebih tinggi", emoji: "🗡️", category: "upset", target: 5, value: (p) => p.upsetWins },
  { id: "upset-10", name: "Giant Slayer X", description: "Kalahkan 10 lawan dengan MMR lebih tinggi", emoji: "⚡", category: "upset", target: 10, value: (p) => p.upsetWins },

  // Social
  { id: "partner-3", name: "Social Butterfly", description: "Main dengan 3 pasangan berbeda", emoji: "🤝", category: "social", target: 3, value: (p) => p.uniquePartners },
  { id: "partner-5", name: "Dynamic Duo", description: "Main dengan 5 pasangan berbeda", emoji: "🫂", category: "social", target: 5, value: (p) => p.uniquePartners },
  { id: "partner-10", name: "Partner Collector", description: "Main dengan 10 pasangan berbeda", emoji: "🌐", category: "social", target: 10, value: (p) => p.uniquePartners },

  // MMR
  { id: "mmr-50", name: "MMR Climber", description: "Kumpulkan +50 MMR dari kemenangan", emoji: "📈", category: "mmr", target: 50, value: (p) => p.mmrGained },
  { id: "mmr-150", name: "MMR Grinder", description: "Kumpulkan +150 MMR dari kemenangan", emoji: "🚀", category: "mmr", target: 150, value: (p) => p.mmrGained },
  { id: "mmr-300", name: "MMR Monster", description: "Kumpulkan +300 MMR dari kemenangan", emoji: "🌟", category: "mmr", target: 300, value: (p) => p.mmrGained },

  // Levels
  { id: "level-b1", name: "Naik Kelas", description: "Capai level B1 (1500 MMR)", emoji: "🏸", category: "level", target: 1500, value: (p) => p.mmr },
  { id: "level-a3", name: "Elite", description: "Capai level A3 (1600 MMR)", emoji: "🏅", category: "level", target: 1600, value: (p) => p.mmr },
  { id: "level-a1", name: "Top of the Club", description: "Capai level A1 (1800 MMR)", emoji: "👑", category: "level", target: 1800, value: (p) => p.mmr },
];

export function buildAchievements(progress: PlayerProgress): Achievement[] {
  return DEFINITIONS.map((definition) => {
    const value = definition.value(progress);
    const progressPercent = Math.min(100, Math.round((value / definition.target) * 100));
    return {
      id: definition.id,
      name: definition.name,
      description: definition.description,
      emoji: definition.emoji,
      category: definition.category,
      target: definition.target,
      value,
      progress: progressPercent,
      unlocked: value >= definition.target,
    };
  }).sort((a, b) => Number(b.unlocked) - Number(a.unlocked) || b.progress - a.progress);
}


