import "server-only";
import { getStreaksForUsers } from "./achievements";
import type { CosmeticKind, CosmeticRarity, EquippedCosmetics, EquippedItem } from "./cosmetics";
import { db } from "./db";
import type { SessionFineStatus } from "./fines";

export type PublicUser = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "member";
  status: "pending" | "approved" | "rejected" | "suspended";
  caption: string;
  avatar_color: string;
  theme: string;
  gender: string;
  points: number;
  mmr: number;
  created_at: string;
  approved_at: string | null;
};

export type PlayerPreview = {
  id: number;
  name: string;
  avatar_color: string;
  caption: string;
  mmr: number;
  status?: string;
  joined_at?: string;
};

export type PlaySession = {
  id: number;
  title: string;
  date: string;
  start_time: string;
  end_time: string;
  venue: string;
  court: string;
  address: string;
  map_url: string;
  capacity: number;
  court_count: number;
  no_show_fine: number;
  level: "all" | "beginner" | "intermediate" | "advanced";
  notes: string;
  status: "open" | "closed" | "completed" | "cancelled";
  created_by: number | null;
  created_at: string;
};

export type SessionWithPlayers = PlaySession & {
  players: PlayerPreview[];
  joinedCount: number;
  waitlistCount: number;
};

export type SessionGuest = {
  id: number;
  session_id: number;
  name: string;
  note: string;
  created_at: string;
  created_by: number | null;
};

export type SessionCourtAssignment = {
  id: number;
  session_id: number;
  court_no: number;
  slot: number;
  user_id: number;
  user_name: string;
  avatar_color: string;
  mmr: number;
};

export type SessionRoundAssignment = {
  id: number;
  round_id: number;
  court_no: number;
  slot: number;
  user_id: number;
  user_name: string;
  avatar_color: string;
  mmr: number;
};

export type SessionRound = {
  id: number;
  session_id: number;
  round_no: number;
  label: string;
  start_time: string;
  end_time: string;
  assignments: SessionRoundAssignment[];
};

export type SessionMatchPlayer = {
  match_id: number;
  user_id: number;
  name: string;
  avatar_color: string;
  team: 1 | 2;
  delta: number;
  points_awarded: number;
};

export type SessionMatchDetail = MatchCard & {
  players: SessionMatchPlayer[];
};

export type SessionFine = {
  id: number;
  session_id: number;
  user_id: number;
  amount: number;
  reason: string;
  status: SessionFineStatus;
  note: string;
  created_at: string;
  paid_at: string | null;
  created_by: number | null;
  user_name: string;
  user_avatar_color: string;
  session_title?: string;
  session_date?: string;
};

export type LeaderboardRow = {
  id: number;
  name: string;
  caption: string;
  avatar_color: string;
  mmr: number;
  points: number;
  role: string;
  matches: number;
  wins: number;
  streak: number;
  cosmetics?: EquippedCosmetics;
};

export type MatchCard = {
  id: number;
  session_id: number | null;
  tournament_id: number | null;
  format: "singles" | "doubles";
  court_no: number | null;
  ranked: number;
  sets: string;
  team1_score: number;
  team2_score: number;
  winner_team: 1 | 2;
  note: string;
  played_at: string;
  team1_names: string;
  team2_names: string;
  my_team?: number;
  my_delta?: number;
  my_points?: number;
};

export type Tournament = {
  id: number;
  name: string;
  description: string;
  type: "monthly" | "annual" | "special";
  template_id: number | null;
  format: "singles" | "doubles" | "mixed" | "team";
  team_size: number;
  team_format: string;
  best_of: number;
  points_to_win: number;
  start_date: string;
  end_date: string;
  venue: string;
  status: "draft" | "registration" | "ongoing" | "completed" | "cancelled";
  max_participants: number;
  entry_points: number;
  champion_note: string;
  created_by: number | null;
  created_at: string;
  participant_count: number;
};

export type TournamentTemplate = {
  id: number;
  name: string;
  description: string;
  format: "singles" | "doubles" | "mixed" | "team";
  team_size: number;
  team_format: string;
  best_of: number;
  points_to_win: number;
  max_participants: number;
  active: number;
  created_by: number | null;
  created_at: string;
};

export type TournamentTeam = {
  id: number;
  tournament_id: number;
  name: string;
  seed: number | null;
  created_at: string;
  member_count: number;
};

export type TournamentTeamMember = PlayerPreview & {
  membership_id: number;
  team_id: number;
  joined_at: string;
};

export type TeamMatch = {
  id: number;
  tournament_id: number;
  team1_id: number;
  team2_id: number;
  team1_name: string;
  team2_name: string;
  score1: number;
  score2: number;
  winner_team_id: number;
  note: string;
  played_at: string;
};

export type TeamStanding = {
  teamId: number;
  name: string;
  seed: number | null;
  played: number;
  wins: number;
  losses: number;
  pointsFor: number;
  pointsAgainst: number;
  diff: number;
};

export type Reward = {
  id: number;
  name: string;
  description: string;
  kind: CosmeticKind;
  payload: string;
  rarity: CosmeticRarity;
  cost_points: number;
  active: number;
  created_at: string;
};

export type UserItem = {
  id: number;
  user_id: number;
  reward_id: number;
  equipped: number;
  variant: number;
  acquired_at: string;
  name: string;
  description: string;
  kind: CosmeticKind;
  payload: string;
  rarity: CosmeticRarity;
  cost_points: number;
};

export type UserBanner = {
  photo: string;
  position: number;
  updated_at: string | null;
};

export type Redemption = {
  id: number;
  user_id: number;
  reward_id: number;
  cost_points: number;
  status: "pending" | "approved" | "fulfilled" | "rejected" | "cancelled";
  note: string;
  created_at: string;
  processed_at: string | null;
  processed_by: number | null;
  reward_name: string;
  reward_kind: CosmeticKind;
  reward_payload: string;
  reward_rarity: CosmeticRarity;
  user_name: string;
};

export type MembershipPlan = {
  id: number;
  name: string;
  badge: string;
  price: number;
  duration_days: number;
  benefits: string;
  emoji: string;
  active: number;
  sort_order: number;
  created_at: string;
  member_count?: number;
};

export type Membership = {
  id: number;
  user_id: number;
  plan_id: number;
  payment_id: number | null;
  status: "pending" | "active" | "expired" | "cancelled";
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
  plan_name: string;
  plan_badge: string;
  plan_price: number;
  plan_emoji: string;
  benefits: string;
  duration_days: number;
  user_name: string;
  user_email: string;
};

export type Payment = {
  id: number;
  invoice_no: string;
  user_id: number;
  type: "membership" | "session" | "tournament" | "other";
  reference_id: number | null;
  amount: number;
  method: "cash" | "transfer" | "qris";
  status: "pending" | "paid" | "rejected" | "refunded";
  note: string;
  admin_note: string;
  created_at: string;
  paid_at: string | null;
  verified_by: number | null;
  user_name: string;
  plan_name: string | null;
  plan_badge: string | null;
};

export type SessionExpense = {
  id: number;
  session_id: number;
  kind: "shuttlecock" | "court" | "other";
  description: string;
  quantity: number;
  unit: string;
  unit_cost: number;
  total_cost: number;
  paid_by: number | null;
  note: string;
  created_at: string;
  created_by: number | null;
  paid_by_name: string | null;
};

export type Racket = {
  id: number;
  brand: string;
  model: string;
  category: "power" | "control" | "speed" | "all-round";
  balance: "head-heavy" | "even-balance" | "head-light";
  flex: "stiff" | "medium" | "flexible";
  weight: string;
  max_tension: number;
  price_min: number;
  price_max: number;
  level: "beginner" | "intermediate" | "advanced";
  summary: string;
  recommended_style: string;
  emoji: string;
  active: number;
  sort_order: number;
  created_at: string;
};

export type Article = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: "tips" | "gear" | "news" | "event";
  author: string;
  cover_emoji: string;
  featured: number;
  published_at: string;
  created_at: string;
};

export type Standing = {
  userId: number;
  name: string;
  avatar_color: string;
  mmr: number;
  played: number;
  wins: number;
  losses: number;
  pointsFor: number;
  pointsAgainst: number;
  diff: number;
};

const PLAYER_FIELDS = "u.id, u.name, u.avatar_color, u.caption, u.mmr";

function attachPlayers<T extends PlaySession>(sessions: T[]): (T & SessionWithPlayers)[] {
  if (sessions.length === 0) return [];
  const ids = sessions.map((session) => session.id);
  const placeholders = ids.map(() => "?").join(",");
  const players = db
    .prepare(
      `SELECT sp.session_id, ${PLAYER_FIELDS}, sp.status, sp.joined_at
       FROM session_players sp
       JOIN users u ON u.id = sp.user_id
       WHERE sp.session_id IN (${placeholders})
         AND sp.status IN ('joined', 'waitlist', 'attended', 'absent')
       ORDER BY CASE sp.status WHEN 'joined' THEN 1 WHEN 'attended' THEN 2 WHEN 'absent' THEN 3 ELSE 4 END, sp.joined_at`,
    )
    .all(...ids) as unknown as (PlayerPreview & { session_id: number })[];

  const bySession = new Map<number, PlayerPreview[]>();
  for (const player of players) {
    const list = bySession.get(player.session_id) ?? [];
    list.push(player);
    bySession.set(player.session_id, list);
  }

  return sessions.map((session) => {
    const sessionPlayers = bySession.get(session.id) ?? [];
    return {
      ...session,
      players: sessionPlayers,
      joinedCount: sessionPlayers.filter((p) => p.status === "joined" || p.status === "attended").length,
      waitlistCount: sessionPlayers.filter((p) => p.status === "waitlist").length,
    };
  });
}

export function getLandingStats() {
  return db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM users WHERE status = 'approved') AS members,
        (SELECT COUNT(*) FROM play_sessions WHERE date >= date('now') AND status IN ('open', 'closed')) AS upcoming_sessions,
        (SELECT COUNT(*) FROM matches) AS matches,
        (SELECT COUNT(*) FROM tournaments WHERE status IN ('registration', 'ongoing')) AS tournaments,
        (SELECT COUNT(*) FROM matches WHERE played_at >= date('now', 'start of month')) AS matches_this_month`,
    )
    .get() as { members: number; upcoming_sessions: number; matches: number; tournaments: number; matches_this_month: number };
}

export function getUpcomingSessions(limit = 4): SessionWithPlayers[] {
  const rows = db
    .prepare(
      `SELECT * FROM play_sessions
       WHERE date >= date('now') AND status IN ('open', 'closed')
       ORDER BY date ASC, start_time ASC
       LIMIT ?`,
    )
    .all(limit) as unknown as PlaySession[];
  return attachPlayers(rows);
}

export function getSessions(limit = 30): SessionWithPlayers[] {
  const rows = db
    .prepare("SELECT * FROM play_sessions ORDER BY date DESC, start_time DESC LIMIT ?")
    .all(limit) as unknown as PlaySession[];
  return attachPlayers(rows);
}

export function getSession(id: number): SessionWithPlayers | null {
  const row = db.prepare("SELECT * FROM play_sessions WHERE id = ?").get(id) as unknown as PlaySession | undefined;
  if (!row) return null;
  return attachPlayers([row])[0] ?? null;
}

export function getUserSessions(userId: number): SessionWithPlayers[] {
  const rows = db
    .prepare(
      `SELECT ps.* FROM play_sessions ps
       JOIN session_players sp ON sp.session_id = ps.id
       WHERE sp.user_id = ? AND sp.status IN ('joined', 'waitlist', 'attended')
       ORDER BY ps.date DESC, ps.start_time DESC LIMIT 20`,
    )
    .all(userId) as unknown as PlaySession[];
  return attachPlayers(rows);
}

export function getEquippedCosmeticsForUsers(userIds: number[]): Map<number, EquippedCosmetics> {
  const map = new Map<number, EquippedCosmetics>();
  if (userIds.length === 0) return map;

  const placeholders = userIds.map(() => "?").join(",");
  const rows = db
    .prepare(
      `SELECT ui.user_id, ui.variant, r.id, r.name, r.kind, r.payload, r.rarity
       FROM user_items ui
       JOIN rewards r ON r.id = ui.reward_id
       WHERE ui.equipped = 1 AND ui.user_id IN (${placeholders})`,
    )
    .all(...userIds) as unknown as {
    user_id: number;
    id: number;
    name: string;
    kind: CosmeticKind;
    payload: string;
    rarity: CosmeticRarity;
    variant: number;
  }[];

  for (const row of rows) {
    const current = map.get(row.user_id) ?? {};
    const item: EquippedItem = {
      id: row.id,
      name: row.name,
      payload: row.payload,
      rarity: row.rarity,
      variant: row.variant ?? 0,
    };
    current[row.kind] = item;
    map.set(row.user_id, current);
  }
  return map;
}

export function getEquippedCosmetics(userId: number): EquippedCosmetics {
  return getEquippedCosmeticsForUsers([userId]).get(userId) ?? {};
}

export function getLeaderboard(limit?: number): LeaderboardRow[] {
  const limitSql = limit ? "LIMIT ?" : "";
  const statement = db.prepare(
    `SELECT u.id, u.name, u.caption, u.avatar_color, u.mmr, u.points, u.role,
            COUNT(m.id) AS matches,
            COALESCE(SUM(CASE WHEN m.winner_team = mp.team THEN 1 ELSE 0 END), 0) AS wins
     FROM users u
     LEFT JOIN match_players mp ON mp.user_id = u.id
     LEFT JOIN matches m ON m.id = mp.match_id AND m.ranked = 1
     WHERE u.status = 'approved'
     GROUP BY u.id
     ORDER BY u.mmr DESC, wins DESC, u.points DESC
     ${limitSql}`,
  );
  const rows = (limit ? statement.all(limit) : statement.all()) as unknown as Omit<LeaderboardRow, "streak">[];
  const cosmetics = getEquippedCosmeticsForUsers(rows.map((row) => row.id));
  const streaks = getStreaksForUsers(rows.map((row) => row.id));
  return rows.map((row) => ({
    ...row,
    streak: streaks.get(row.id)?.current ?? 0,
    cosmetics: cosmetics.get(row.id) ?? {},
  }));
}

export function getUser(id: number): PublicUser | null {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as unknown as PublicUser | undefined;
  return row ? { ...row } : null;
}

export function getUserStats(userId: number) {
  const row = db
    .prepare(
      `SELECT COUNT(*) AS matches,
              COALESCE(SUM(CASE WHEN m.winner_team = mp.team THEN 1 ELSE 0 END), 0) AS wins,
              COALESCE(SUM(CASE WHEN m.winner_team != mp.team THEN 1 ELSE 0 END), 0) AS losses,
              COALESCE(SUM(CASE WHEN m.winner_team = mp.team THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(*), 0), 0) AS win_rate
       FROM match_players mp
       JOIN matches m ON m.id = mp.match_id
       WHERE mp.user_id = ? AND m.ranked = 1`,
    )
    .get(userId) as { matches: number; wins: number; losses: number; win_rate: number };
  return {
    matches: row.matches,
    wins: row.wins,
    losses: row.losses,
    winRate: Math.round(row.win_rate),
  };
}

export function getUserMatches(userId: number, limit = 10): MatchCard[] {
  return db
    .prepare(
      `SELECT m.id, m.session_id, m.tournament_id, m.format, m.team1_score, m.team2_score,
              m.winner_team, m.ranked, m.court_no, m.sets, m.note, m.played_at,
              (SELECT group_concat(u2.name, ' & ') FROM match_players mp2 JOIN users u2 ON u2.id = mp2.user_id
               WHERE mp2.match_id = m.id AND mp2.team = 1) AS team1_names,
              (SELECT group_concat(u2.name, ' & ') FROM match_players mp2 JOIN users u2 ON u2.id = mp2.user_id
               WHERE mp2.match_id = m.id AND mp2.team = 2) AS team2_names,
              mp.team AS my_team, mp.delta AS my_delta, mp.points_awarded AS my_points
       FROM matches m
       JOIN match_players mp ON mp.match_id = m.id AND mp.user_id = ?
       ORDER BY m.played_at DESC, m.id DESC
       LIMIT ?`,
    )
    .all(userId, limit) as unknown as MatchCard[];
}

export function getSessionMatches(sessionId: number): MatchCard[] {
  return db
    .prepare(
      `SELECT m.id, m.session_id, m.tournament_id, m.format, m.team1_score, m.team2_score,
              m.winner_team, m.ranked, m.court_no, m.sets, m.note, m.played_at,
              (SELECT group_concat(u2.name, ' & ') FROM match_players mp2 JOIN users u2 ON u2.id = mp2.user_id
               WHERE mp2.match_id = m.id AND mp2.team = 1) AS team1_names,
              (SELECT group_concat(u2.name, ' & ') FROM match_players mp2 JOIN users u2 ON u2.id = mp2.user_id
               WHERE mp2.match_id = m.id AND mp2.team = 2) AS team2_names
       FROM matches m
       WHERE m.session_id = ?
       ORDER BY m.played_at DESC, m.id DESC`,
    )
    .all(sessionId) as unknown as MatchCard[];
}

export function getSessionMatchDetails(sessionId: number): SessionMatchDetail[] {
  const matches = getSessionMatches(sessionId);
  if (matches.length === 0) return [];

  const matchIds = matches.map((match) => match.id);
  const placeholders = matchIds.map(() => "?").join(",");
  const players = db
    .prepare(
      `SELECT mp.match_id, mp.user_id, u.name, u.avatar_color, mp.team, mp.delta, mp.points_awarded
       FROM match_players mp
       JOIN users u ON u.id = mp.user_id
       WHERE mp.match_id IN (${placeholders})
       ORDER BY mp.match_id ASC, mp.team ASC, u.name ASC`,
    )
    .all(...matchIds) as unknown as SessionMatchPlayer[];

  const byMatch = new Map<number, SessionMatchPlayer[]>();
  for (const player of players) {
    const list = byMatch.get(player.match_id) ?? [];
    list.push(player);
    byMatch.set(player.match_id, list);
  }

  return matches.map((match) => ({
    ...match,
    players: byMatch.get(match.id) ?? [],
  }));
}

export function getRecentMatches(limit = 6): MatchCard[] {
  return db
    .prepare(
      `SELECT m.id, m.session_id, m.tournament_id, m.format, m.team1_score, m.team2_score,
              m.winner_team, m.ranked, m.court_no, m.sets, m.note, m.played_at,
              (SELECT group_concat(u2.name, ' & ') FROM match_players mp2 JOIN users u2 ON u2.id = mp2.user_id
               WHERE mp2.match_id = m.id AND mp2.team = 1) AS team1_names,
              (SELECT group_concat(u2.name, ' & ') FROM match_players mp2 JOIN users u2 ON u2.id = mp2.user_id
               WHERE mp2.match_id = m.id AND mp2.team = 2) AS team2_names
       FROM matches m
       ORDER BY m.played_at DESC, m.id DESC
       LIMIT ?`,
    )
    .all(limit) as unknown as MatchCard[];
}

export function getPointsHistory(userId: number, limit = 25) {
  return db
    .prepare("SELECT * FROM points_ledger WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT ?")
    .all(userId, limit) as unknown as {
    id: number;
    user_id: number;
    amount: number;
    type: string;
    description: string;
    created_at: string;
  }[];
}

export function getRewards(includeInactive = false): Reward[] {
  return db
    .prepare(
      `SELECT * FROM rewards ${includeInactive ? "" : "WHERE active = 1"}
       ORDER BY CASE kind WHEN 'frame' THEN 1 WHEN 'title' THEN 2 WHEN 'pet' THEN 3 ELSE 4 END, cost_points ASC`,
    )
    .all() as unknown as Reward[];
}

export function getReward(id: number): Reward | null {
  return (db.prepare("SELECT * FROM rewards WHERE id = ?").get(id) as unknown as Reward) ?? null;
}

export function getUserRedemptions(userId: number): Redemption[] {
  return db
    .prepare(
      `SELECT r.*, rw.name AS reward_name, rw.kind AS reward_kind, rw.payload AS reward_payload,
              rw.rarity AS reward_rarity, u.name AS user_name
       FROM redemptions r
       JOIN rewards rw ON rw.id = r.reward_id
       JOIN users u ON u.id = r.user_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC, r.id DESC`,
    )
    .all(userId) as unknown as Redemption[];
}

export function getAllRedemptions(): Redemption[] {
  return db
    .prepare(
      `SELECT r.*, rw.name AS reward_name, rw.kind AS reward_kind, rw.payload AS reward_payload,
              rw.rarity AS reward_rarity, u.name AS user_name
       FROM redemptions r
       JOIN rewards rw ON rw.id = r.reward_id
       JOIN users u ON u.id = r.user_id
       ORDER BY r.created_at DESC, r.id DESC`,
    )
    .all() as unknown as Redemption[];
}

export function getUserItems(userId: number): UserItem[] {
  return db
    .prepare(
      `SELECT ui.id, ui.user_id, ui.reward_id, ui.equipped, ui.variant, ui.acquired_at,
              r.name, r.description, r.kind, r.payload, r.rarity, r.cost_points
       FROM user_items ui
       JOIN rewards r ON r.id = ui.reward_id
       WHERE ui.user_id = ?
       ORDER BY CASE r.kind WHEN 'frame' THEN 1 WHEN 'title' THEN 2 WHEN 'pet' THEN 3 ELSE 4 END,
                ui.equipped DESC, r.cost_points ASC`,
    )
    .all(userId) as unknown as UserItem[];
}

export function getUserBanner(userId: number): UserBanner {
  const row = db
    .prepare("SELECT photo, position, updated_at FROM user_banners WHERE user_id = ?")
    .get(userId) as unknown as UserBanner | undefined;
  return row ?? { photo: "", position: 50, updated_at: null };
}

export function getTournaments(type?: string): Tournament[] {
  const where = type && ["monthly", "annual", "special"].includes(type) ? "WHERE t.type = ?" : "";
  const statement = db.prepare(
    `SELECT t.*,
       CASE WHEN t.format = 'team'
         THEN (SELECT COUNT(*) FROM tournament_teams tt WHERE tt.tournament_id = t.id)
         ELSE (SELECT COUNT(*) FROM tournament_participants p WHERE p.tournament_id = t.id)
       END AS participant_count
     FROM tournaments t
     ${where}
     ORDER BY CASE t.status WHEN 'ongoing' THEN 1 WHEN 'registration' THEN 2 WHEN 'completed' THEN 3 ELSE 4 END,
              t.start_date ASC`,
  );
  return (type && where ? statement.all(type) : statement.all()) as unknown as Tournament[];
}

export function getTournament(id: number): Tournament | null {
  return (
    (db
      .prepare(
        `SELECT t.*,
           CASE WHEN t.format = 'team'
             THEN (SELECT COUNT(*) FROM tournament_teams tt WHERE tt.tournament_id = t.id)
             ELSE (SELECT COUNT(*) FROM tournament_participants p WHERE p.tournament_id = t.id)
           END AS participant_count
         FROM tournaments t WHERE t.id = ?`,
      )
      .get(id) as unknown as Tournament) ?? null
  );
}

export function getTournamentTemplates(includeInactive = false): TournamentTemplate[] {
  return db
    .prepare(`SELECT * FROM tournament_templates ${includeInactive ? "" : "WHERE active = 1"} ORDER BY name ASC`)
    .all() as unknown as TournamentTemplate[];
}

export function getTournamentTemplate(id: number): TournamentTemplate | null {
  return (
    (db.prepare("SELECT * FROM tournament_templates WHERE id = ?").get(id) as unknown as TournamentTemplate) ?? null
  );
}

export function getTournamentTeams(tournamentId: number): TournamentTeam[] {
  return db
    .prepare(
      `SELECT t.*, (SELECT COUNT(*) FROM tournament_team_members m WHERE m.team_id = t.id) AS member_count
       FROM tournament_teams t
       WHERE t.tournament_id = ?
       ORDER BY COALESCE(t.seed, 999) ASC, t.id ASC`,
    )
    .all(tournamentId) as unknown as TournamentTeam[];
}

export function getTournamentTeamMembers(tournamentId: number): TournamentTeamMember[] {
  return db
    .prepare(
      `SELECT tm.id AS membership_id, tm.team_id, tm.joined_at, u.id, u.name, u.avatar_color, u.caption, u.mmr
       FROM tournament_team_members tm
       JOIN tournament_teams t ON t.id = tm.team_id
       JOIN users u ON u.id = tm.user_id
       WHERE t.tournament_id = ?
       ORDER BY tm.team_id ASC, u.name ASC`,
    )
    .all(tournamentId) as unknown as TournamentTeamMember[];
}

export function getTeamMatches(tournamentId: number): TeamMatch[] {
  return db
    .prepare(
      `SELECT m.*, t1.name AS team1_name, t2.name AS team2_name
       FROM tournament_team_matches m
       JOIN tournament_teams t1 ON t1.id = m.team1_id
       JOIN tournament_teams t2 ON t2.id = m.team2_id
       WHERE m.tournament_id = ?
       ORDER BY m.played_at ASC, m.id ASC`,
    )
    .all(tournamentId) as unknown as TeamMatch[];
}

export function getTeamStandings(tournamentId: number): TeamStanding[] {
  const teams = getTournamentTeams(tournamentId);
  const matches = getTeamMatches(tournamentId);
  const map = new Map<number, TeamStanding>();

  for (const team of teams) {
    map.set(team.id, {
      teamId: team.id,
      name: team.name,
      seed: team.seed,
      played: 0,
      wins: 0,
      losses: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      diff: 0,
    });
  }

  for (const match of matches) {
    const team1 = map.get(match.team1_id);
    const team2 = map.get(match.team2_id);
    if (team1) {
      team1.played += 1;
      team1.pointsFor += match.score1;
      team1.pointsAgainst += match.score2;
      if (match.winner_team_id === match.team1_id) team1.wins += 1;
      else team1.losses += 1;
      team1.diff = team1.pointsFor - team1.pointsAgainst;
    }
    if (team2) {
      team2.played += 1;
      team2.pointsFor += match.score2;
      team2.pointsAgainst += match.score1;
      if (match.winner_team_id === match.team2_id) team2.wins += 1;
      else team2.losses += 1;
      team2.diff = team2.pointsFor - team2.pointsAgainst;
    }
  }

  return [...map.values()].sort(
    (a, b) => b.wins - a.wins || b.diff - a.diff || b.pointsFor - a.pointsFor,
  );
}

export function getTournamentParticipants(tournamentId: number) {
  return db
    .prepare(
      `SELECT ${PLAYER_FIELDS}, tp.seed, tp.registered_at
       FROM tournament_participants tp
       JOIN users u ON u.id = tp.user_id
       WHERE tp.tournament_id = ?
       ORDER BY COALESCE(tp.seed, 999) ASC, tp.registered_at ASC`,
    )
    .all(tournamentId) as unknown as (PlayerPreview & { seed: number | null; registered_at: string })[];
}

export function getTournamentMatches(tournamentId: number): MatchCard[] {
  return db
    .prepare(
      `SELECT m.id, m.session_id, m.tournament_id, m.format, m.team1_score, m.team2_score,
              m.winner_team, m.ranked, m.court_no, m.sets, m.note, m.played_at,
              (SELECT group_concat(u2.name, ' & ') FROM match_players mp2 JOIN users u2 ON u2.id = mp2.user_id
               WHERE mp2.match_id = m.id AND mp2.team = 1) AS team1_names,
              (SELECT group_concat(u2.name, ' & ') FROM match_players mp2 JOIN users u2 ON u2.id = mp2.user_id
               WHERE mp2.match_id = m.id AND mp2.team = 2) AS team2_names
       FROM matches m
       WHERE m.tournament_id = ?
       ORDER BY m.played_at ASC, m.id ASC`,
    )
    .all(tournamentId) as unknown as MatchCard[];
}

export function getTournamentStandings(tournamentId: number): Standing[] {
  const participants = getTournamentParticipants(tournamentId);
  const matches = db
    .prepare(
      `SELECT m.id, m.winner_team, m.team1_score, m.team2_score, mp.user_id, mp.team
       FROM matches m
       JOIN match_players mp ON mp.match_id = m.id
       WHERE m.tournament_id = ? AND m.ranked = 1`,
    )
    .all(tournamentId) as unknown as {
    id: number;
    winner_team: 1 | 2;
    team1_score: number;
    team2_score: number;
    user_id: number;
    team: 1 | 2;
  }[];

  const map = new Map<number, Standing>();
  for (const p of participants) {
    map.set(p.id, {
      userId: p.id,
      name: p.name,
      avatar_color: p.avatar_color,
      mmr: p.mmr,
      played: 0,
      wins: 0,
      losses: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      diff: 0,
    });
  }

  for (const row of matches) {
    const standing = map.get(row.user_id);
    if (!standing) continue;
    const won = row.winner_team === row.team;
    standing.played += 1;
    standing.wins += won ? 1 : 0;
    standing.losses += won ? 0 : 1;
    standing.pointsFor += row.team === 1 ? row.team1_score : row.team2_score;
    standing.pointsAgainst += row.team === 1 ? row.team2_score : row.team1_score;
    standing.diff = standing.pointsFor - standing.pointsAgainst;
  }

  return [...map.values()].sort(
    (a, b) => b.wins - a.wins || b.diff - a.diff || b.pointsFor - a.pointsFor || b.mmr - a.mmr,
  );
}

export function getPendingUsers(): PublicUser[] {
  return db
    .prepare("SELECT * FROM users WHERE status = 'pending' ORDER BY created_at ASC")
    .all() as unknown as PublicUser[];
}

export function getAllUsers(): PublicUser[] {
  return db
    .prepare(
      `SELECT * FROM users
       ORDER BY CASE status WHEN 'pending' THEN 1 WHEN 'approved' THEN 2 ELSE 3 END, name ASC`,
    )
    .all() as unknown as PublicUser[];
}

export function getAdminOverview() {
  return db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM users WHERE status = 'pending') AS pending_users,
        (SELECT COUNT(*) FROM users WHERE status = 'approved') AS members,
        (SELECT COUNT(*) FROM play_sessions WHERE date >= date('now') AND status = 'open') AS upcoming_sessions,
        (SELECT COUNT(*) FROM matches WHERE played_at >= date('now', 'start of month')) AS matches_this_month,
        (SELECT COUNT(*) FROM redemptions WHERE status = 'fulfilled') AS purchases_total,
        (SELECT COUNT(*) FROM redemptions WHERE status = 'fulfilled' AND created_at >= date('now', 'start of month')) AS purchases_this_month,
        (SELECT COUNT(*) FROM payments WHERE status = 'pending') AS pending_payments,
        (SELECT COUNT(*) FROM memberships WHERE status = 'active' AND (ends_at IS NULL OR ends_at >= datetime('now'))) AS active_memberships,
        (SELECT COUNT(*) FROM tournaments WHERE status IN ('registration', 'ongoing')) AS active_tournaments`,
    )
    .get() as {
    pending_users: number;
    members: number;
    upcoming_sessions: number;
    matches_this_month: number;
    purchases_total: number;
    purchases_this_month: number;
    pending_payments: number;
    active_memberships: number;
    active_tournaments: number;
  };
}

export type ApprovedUserOption = Pick<PublicUser, "id" | "name" | "mmr" | "avatar_color" | "gender">;

export function getApprovedUsers(): ApprovedUserOption[] {
  const rows = db
    .prepare("SELECT id, name, mmr, avatar_color, gender FROM users WHERE status = 'approved' ORDER BY name ASC")
    .all() as unknown as ApprovedUserOption[];
  return rows.map((row) => ({ ...row }));
}

export function getMyTournamentCount(userId: number) {
  return (
    db.prepare("SELECT COUNT(*) AS count FROM tournament_participants WHERE user_id = ?").get(userId) as {
      count: number;
    }
  ).count;
}

/* ----------------------------- membership ------------------------------- */

const MEMBERSHIP_SELECT = `
  SELECT m.*, p.name AS plan_name, p.badge AS plan_badge, p.price AS plan_price,
         p.emoji AS plan_emoji, p.benefits AS benefits, p.duration_days AS duration_days,
         u.name AS user_name, u.email AS user_email
  FROM memberships m
  JOIN membership_plans p ON p.id = m.plan_id
  JOIN users u ON u.id = m.user_id
`;

export function getMembershipPlans(includeInactive = false): MembershipPlan[] {
  return db
    .prepare(
      `SELECT p.*,
        (SELECT COUNT(*) FROM memberships m
         WHERE m.plan_id = p.id AND m.status = 'active'
           AND (m.ends_at IS NULL OR m.ends_at >= datetime('now'))) AS member_count
       FROM membership_plans p
       ${includeInactive ? "" : "WHERE p.active = 1"}
       ORDER BY p.sort_order ASC, p.id ASC`,
    )
    .all() as unknown as MembershipPlan[];
}

export function getMembershipPlan(id: number): MembershipPlan | null {
  const row = db.prepare("SELECT * FROM membership_plans WHERE id = ?").get(id) as unknown as MembershipPlan | undefined;
  return row ? { ...row } : null;
}

export function getActiveMembership(userId: number): Membership | null {
  return (
    (db
      .prepare(
        `${MEMBERSHIP_SELECT}
         WHERE m.user_id = ? AND m.status = 'active'
           AND (m.ends_at IS NULL OR m.ends_at >= datetime('now'))
         ORDER BY m.id DESC LIMIT 1`,
      )
      .get(userId) as unknown as Membership) ?? null
  );
}

export function getPendingMembership(userId: number): Membership | null {
  return (
    (db
      .prepare(
        `${MEMBERSHIP_SELECT}
         WHERE m.user_id = ? AND m.status = 'pending'
         ORDER BY m.id DESC LIMIT 1`,
      )
      .get(userId) as unknown as Membership) ?? null
  );
}

export function getMembershipList(): Membership[] {
  return db
    .prepare(
      `${MEMBERSHIP_SELECT}
       ORDER BY CASE m.status WHEN 'pending' THEN 1 WHEN 'active' THEN 2 ELSE 3 END, m.id DESC`,
    )
    .all() as unknown as Membership[];
}

export function getUserPayments(userId: number): Payment[] {
  return db
    .prepare(
      `SELECT pay.*, u.name AS user_name, p.name AS plan_name, p.badge AS plan_badge
       FROM payments pay
       JOIN users u ON u.id = pay.user_id
       LEFT JOIN membership_plans p ON p.id = pay.reference_id AND pay.type = 'membership'
       WHERE pay.user_id = ?
       ORDER BY pay.created_at DESC, pay.id DESC`,
    )
    .all(userId) as unknown as Payment[];
}

export function getPendingPayments(): Payment[] {
  return db
    .prepare(
      `SELECT pay.*, u.name AS user_name, p.name AS plan_name, p.badge AS plan_badge
       FROM payments pay
       JOIN users u ON u.id = pay.user_id
       LEFT JOIN membership_plans p ON p.id = pay.reference_id AND pay.type = 'membership'
       WHERE pay.status = 'pending'
       ORDER BY pay.created_at ASC, pay.id ASC`,
    )
    .all() as unknown as Payment[];
}

export function getAllPayments(limit = 50): Payment[] {
  return db
    .prepare(
      `SELECT pay.*, u.name AS user_name, p.name AS plan_name, p.badge AS plan_badge
       FROM payments pay
       JOIN users u ON u.id = pay.user_id
       LEFT JOIN membership_plans p ON p.id = pay.reference_id AND pay.type = 'membership'
       ORDER BY CASE pay.status WHEN 'pending' THEN 1 ELSE 2 END, pay.created_at DESC, pay.id DESC
       LIMIT ?`,
    )
    .all(limit) as unknown as Payment[];
}

/* -------------------------- session expenses ---------------------------- */

export function getSessionExpenses(sessionId: number): SessionExpense[] {
  return db
    .prepare(
      `SELECT e.*, u.name AS paid_by_name
       FROM session_expenses e
       LEFT JOIN users u ON u.id = e.paid_by
       WHERE e.session_id = ?
       ORDER BY e.created_at DESC, e.id DESC`,
    )
    .all(sessionId) as unknown as SessionExpense[];
}

/* -------------------------- session guests & fines ----------------------- */

export function getSessionGuests(sessionId: number): SessionGuest[] {
  return db
    .prepare("SELECT * FROM session_guests WHERE session_id = ? ORDER BY created_at ASC, id ASC")
    .all(sessionId) as unknown as SessionGuest[];
}

export function getSessionCourtAssignments(sessionId: number): SessionCourtAssignment[] {
  return db
    .prepare(
      `SELECT ca.id, ca.session_id, ca.court_no, ca.slot, ca.user_id,
              u.name AS user_name, u.avatar_color, u.mmr
       FROM session_court_assignments ca
       JOIN users u ON u.id = ca.user_id
       WHERE ca.session_id = ?
       ORDER BY ca.court_no ASC, ca.slot ASC`,
    )
    .all(sessionId) as unknown as SessionCourtAssignment[];
}

export function getSessionRounds(sessionId: number): SessionRound[] {
  const rounds = db
    .prepare(
      `SELECT id, session_id, round_no, label, start_time, end_time
       FROM session_rounds
       WHERE session_id = ?
       ORDER BY round_no ASC`,
    )
    .all(sessionId) as unknown as Omit<SessionRound, "assignments">[];
  if (rounds.length === 0) return [];

  const roundIds = rounds.map((round) => round.id);
  const placeholders = roundIds.map(() => "?").join(",");
  const assignments = db
    .prepare(
      `SELECT ra.id, ra.round_id, ra.court_no, ra.slot, ra.user_id,
              u.name AS user_name, u.avatar_color, u.mmr
       FROM session_round_assignments ra
       JOIN users u ON u.id = ra.user_id
       WHERE ra.round_id IN (${placeholders})
       ORDER BY ra.court_no ASC, ra.slot ASC`,
    )
    .all(...roundIds) as unknown as SessionRoundAssignment[];

  return rounds.map((round) => ({
    ...round,
    assignments: assignments.filter((assignment) => assignment.round_id === round.id),
  }));
}

export function getSessionFines(sessionId: number): SessionFine[] {
  return db
    .prepare(
      `SELECT f.*, u.name AS user_name, u.avatar_color AS user_avatar_color
       FROM session_fines f
       JOIN users u ON u.id = f.user_id
       WHERE f.session_id = ?
       ORDER BY CASE f.status WHEN 'unpaid' THEN 1 WHEN 'paid' THEN 2 ELSE 3 END,
                f.created_at DESC, f.id DESC`,
    )
    .all(sessionId) as unknown as SessionFine[];
}

export function getUserFines(userId: number): SessionFine[] {
  return db
    .prepare(
      `SELECT f.*, u.name AS user_name, u.avatar_color AS user_avatar_color,
              ps.title AS session_title, ps.date AS session_date
       FROM session_fines f
       JOIN users u ON u.id = f.user_id
       JOIN play_sessions ps ON ps.id = f.session_id
       WHERE f.user_id = ?
       ORDER BY CASE f.status WHEN 'unpaid' THEN 1 WHEN 'paid' THEN 2 ELSE 3 END,
                ps.date DESC, f.id DESC`,
    )
    .all(userId) as unknown as SessionFine[];
}

export function getUserSessionFine(sessionId: number, userId: number): SessionFine | null {
  return (
    (db
      .prepare(
        `SELECT f.*, u.name AS user_name, u.avatar_color AS user_avatar_color
         FROM session_fines f
         JOIN users u ON u.id = f.user_id
         WHERE f.session_id = ? AND f.user_id = ?`,
      )
      .get(sessionId, userId) as unknown as SessionFine) ?? null
  );
}

/* ----------------------------- content ---------------------------------- */

export function getRackets(): Racket[] {
  return db
    .prepare("SELECT * FROM rackets WHERE active = 1 ORDER BY sort_order ASC, id ASC")
    .all() as unknown as Racket[];
}

export function getArticles(category?: string): Article[] {
  const where = category && ["tips", "gear", "news", "event"].includes(category) ? "WHERE category = ?" : "";
  const statement = db.prepare(
    `SELECT * FROM articles ${where} ORDER BY featured DESC, published_at DESC, id DESC`,
  );
  return (category && where ? statement.all(category) : statement.all()) as unknown as Article[];
}

export function getArticle(slug: string): Article | null {
  const row = db.prepare("SELECT * FROM articles WHERE slug = ?").get(slug) as unknown as Article | undefined;
  return row ? { ...row } : null;
}

export function getLatestArticles(limit = 3): Article[] {
  return db
    .prepare("SELECT * FROM articles ORDER BY featured DESC, published_at DESC LIMIT ?")
    .all(limit) as unknown as Article[];
}
