import { db } from "./db";

type PointType = "attendance" | "win" | "loss" | "bonus" | "redemption" | "refund" | "adjustment";

type AwardOptions = {
  sessionId?: number | null;
  matchId?: number | null;
  redemptionId?: number | null;
  createdBy?: number | null;
};

export function awardPoints(userId: number, amount: number, type: PointType, description: string, options: AwardOptions = {}) {
  db.prepare(
    `INSERT INTO points_ledger (user_id, amount, type, description, session_id, match_id, redemption_id, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    userId,
    amount,
    type,
    description,
    options.sessionId ?? null,
    options.matchId ?? null,
    options.redemptionId ?? null,
    options.createdBy ?? null,
  );
  db.prepare("UPDATE users SET points = points + ? WHERE id = ?").run(amount, userId);
}

export const POINT_RULES = [
  { label: "Hadir sesi main", value: 10 },
  { label: "Menang match", value: 25 },
  { label: "Kalah match", value: 5 },
];
