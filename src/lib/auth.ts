import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

const COOKIE_NAME = "smash_session";
const SESSION_DAYS = 30;

export type SessionUser = {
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

export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

export async function createAuthSession(userId: number) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);

  db.prepare("INSERT INTO auth_sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(
    token,
    userId,
    expires.toISOString(),
  );

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function invalidateOtherSessions(userId: number) {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (token) {
    db.prepare("DELETE FROM auth_sessions WHERE user_id = ? AND token != ?").run(userId, token);
  }
}

export async function destroyAuthSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (token) {
    db.prepare("DELETE FROM auth_sessions WHERE token = ?").run(token);
  }
  cookieStore.delete(COOKIE_NAME);
}

/**
 * Admin otomatis memiliki semua item aktif, termasuk item baru yang
 * ditambahkan setelah seed. Idempoten: item yang sudah dimiliki dilewati.
 */
function grantAdminCosmetics(user: SessionUser) {
  if (user.role !== "admin") return;
  db.prepare(
    `INSERT OR IGNORE INTO user_items (user_id, reward_id, equipped, variant)
     SELECT ?, id, 0, 0 FROM rewards WHERE active = 1`,
  ).run(user.id);
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.status, u.caption, u.avatar_color, u.theme, u.gender,
              u.points, u.mmr, u.created_at, u.approved_at
       FROM auth_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > datetime('now')
       LIMIT 1`,
    )
    .get(token) as SessionUser | undefined;

  if (!row || row.status !== "approved") return null;
  grantAdminCosmetics(row);
  return { ...row };
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}
