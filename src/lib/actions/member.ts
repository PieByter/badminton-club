"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hashPassword, invalidateOtherSessions, requireUser, verifyPassword } from "@/lib/auth";
import { db, transaction } from "@/lib/db";
import { awardPoints } from "@/lib/points";
import { AVATAR_COLOR_KEYS } from "@/lib/tiers";
import type { ActionState } from "./types";

export async function joinSessionAction(formData: FormData) {
  const user = await requireUser();
  const sessionId = Number(formData.get("sessionId"));
  const session = db.prepare("SELECT * FROM play_sessions WHERE id = ?").get(sessionId) as
    | { id: number; status: string; capacity: number; date: string }
    | undefined;

  if (!session) redirect("/sessions?error=Sesi+tidak+ditemukan");
  if (session.status !== "open") redirect(`/sessions/${sessionId}?error=Sesi+ini+sudah+ditutup`);
  if (session.date < new Date().toISOString().slice(0, 10)) {
    redirect(`/sessions/${sessionId}?error=Sesi+sudah+lewat`);
  }

  const existing = db
    .prepare("SELECT id, status FROM session_players WHERE session_id = ? AND user_id = ?")
    .get(sessionId, user.id) as { id: number; status: string } | undefined;

  if (existing && existing.status !== "cancelled") {
    redirect(`/sessions/${sessionId}?error=Kamu+sudah+terdaftar+di+sesi+ini`);
  }

  const count = db
    .prepare(
      "SELECT COUNT(*) AS count FROM session_players WHERE session_id = ? AND status IN ('joined', 'attended')",
    )
    .get(sessionId) as { count: number };

  const status = count.count < session.capacity ? "joined" : "waitlist";

  db.prepare(
    `INSERT INTO session_players (session_id, user_id, status)
     VALUES (?, ?, ?)
     ON CONFLICT(session_id, user_id) DO UPDATE SET status = excluded.status, joined_at = datetime('now')`,
  ).run(sessionId, user.id, status);

  revalidatePath("/");
  revalidatePath("/sessions");
  revalidatePath(`/sessions/${sessionId}`);

  const message =
    status === "joined"
      ? "Berhasil+join+sesi!+Sampai+jumpa+di+lapangan."
      : "Sesi+penuh,+kamu+masuk+waitlist.+Kami+kabari+kalau+ada+slot+kosong.";
  redirect(`/sessions/${sessionId}?ok=${message}`);
}

export async function leaveSessionAction(formData: FormData) {
  const user = await requireUser();
  const sessionId = Number(formData.get("sessionId"));

  const row = db
    .prepare("SELECT id, status FROM session_players WHERE session_id = ? AND user_id = ?")
    .get(sessionId, user.id) as { id: number; status: string } | undefined;

  if (!row || row.status === "cancelled") {
    redirect(`/sessions/${sessionId}?error=Kamu+belum+terdaftar+di+sesi+ini`);
  }

  transaction(() => {
    db.prepare("UPDATE session_players SET status = 'cancelled' WHERE id = ?").run(row.id);

    if (row.status === "joined" || row.status === "attended") {
      const next = db
        .prepare(
          "SELECT id FROM session_players WHERE session_id = ? AND status = 'waitlist' ORDER BY joined_at ASC LIMIT 1",
        )
        .get(sessionId) as { id: number } | undefined;
      if (next) {
        db.prepare("UPDATE session_players SET status = 'joined' WHERE id = ?").run(next.id);
      }
    }
  });

  revalidatePath("/");
  revalidatePath("/sessions");
  revalidatePath(`/sessions/${sessionId}`);
  redirect(`/sessions/${sessionId}?ok=Kamu+keluar+dari+sesi.+Slot+diberikan+ke+waitlist+berikutnya.`);
}

const profileSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(60, "Nama maksimal 60 karakter"),
  caption: z.string().trim().max(160, "Caption maksimal 160 karakter"),
  avatarColor: z.string().refine((value) => AVATAR_COLOR_KEYS.includes(value), "Warna tidak valid"),
});

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    caption: formData.get("caption"),
    avatarColor: formData.get("avatarColor"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  db.prepare("UPDATE users SET name = ?, caption = ?, avatar_color = ? WHERE id = ?").run(
    parsed.data.name,
    parsed.data.caption,
    parsed.data.avatarColor,
    user.id,
  );

  revalidatePath("/profile");
  revalidatePath(`/players/${user.id}`);
  revalidatePath("/leaderboard");
  revalidatePath("/", "layout");
  return { success: "Profil berhasil diperbarui." };
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password lama wajib diisi"),
    newPassword: z.string().min(8, "Password baru minimal 8 karakter").max(100, "Password terlalu panjang"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password baru tidak cocok",
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ["newPassword"],
    message: "Password baru harus berbeda dari password lama",
  });

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const parsed = passwordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const row = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(user.id) as
    | { password_hash: string }
    | undefined;
  if (!row || !verifyPassword(parsed.data.currentPassword, row.password_hash)) {
    return { error: "Password lama salah." };
  }

  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
    hashPassword(parsed.data.newPassword),
    user.id,
  );
  await invalidateOtherSessions(user.id);

  revalidatePath("/profile");
  return { success: "Password berhasil diganti. Gunakan password baru saat login berikutnya." };
}

export async function redeemRewardAction(formData: FormData) {
  const user = await requireUser();
  const rewardId = Number(formData.get("rewardId"));

  const reward = db.prepare("SELECT * FROM rewards WHERE id = ? AND active = 1").get(rewardId) as
    | { id: number; name: string; cost_points: number; stock: number }
    | undefined;

  if (!reward) redirect("/rewards?error=Reward+tidak+tersedia");
  if (reward.stock <= 0) redirect("/rewards?error=Stok+reward+habis");

  const fresh = db.prepare("SELECT points FROM users WHERE id = ?").get(user.id) as { points: number };
  if (fresh.points < reward.cost_points) {
    redirect("/rewards?error=Poin+kamu+belum+cukup+untuk+reward+ini");
  }

  const redemptionId = transaction(() => {
    db.prepare("UPDATE rewards SET stock = stock - 1 WHERE id = ? AND stock > 0").run(reward.id);
    const result = db
      .prepare("INSERT INTO redemptions (user_id, reward_id, cost_points, status) VALUES (?, ?, ?, 'pending')")
      .run(user.id, reward.id, reward.cost_points);
    const id = Number(result.lastInsertRowid);
    awardPoints(user.id, -reward.cost_points, "redemption", `Redeem: ${reward.name}`, {
      redemptionId: id,
    });
    return id;
  });

  revalidatePath("/rewards");
  revalidatePath("/profile");
  revalidatePath("/admin/redemptions");
  redirect(`/rewards?ok=Permintaan+redeem+${encodeURIComponent(reward.name)}+terkirim!+Tunggu+approval+admin.+%23${redemptionId}`);
}

export async function cancelRedemptionAction(formData: FormData) {
  const user = await requireUser();
  const redemptionId = Number(formData.get("redemptionId"));

  const redemption = db
    .prepare("SELECT * FROM redemptions WHERE id = ? AND user_id = ? AND status = 'pending'")
    .get(redemptionId, user.id) as
    | { id: number; reward_id: number; cost_points: number }
    | undefined;

  if (!redemption) redirect("/profile?error=Redeem+tidak+ditemukan+atau+sudah+diproses");

  transaction(() => {
    db.prepare("UPDATE redemptions SET status = 'cancelled', processed_at = datetime('now') WHERE id = ?").run(
      redemption.id,
    );
    db.prepare("UPDATE rewards SET stock = stock + 1 WHERE id = ?").run(redemption.reward_id);
    awardPoints(user.id, redemption.cost_points, "refund", "Refund redeem dibatalkan", {
      redemptionId: redemption.id,
    });
  });

  revalidatePath("/profile");
  revalidatePath("/rewards");
  redirect("/profile?ok=Redeem+dibatalkan+dan+poin+dikembalikan");
}

export async function registerTournamentAction(formData: FormData) {
  const user = await requireUser();
  const tournamentId = Number(formData.get("tournamentId"));

  const tournament = db.prepare("SELECT * FROM tournaments WHERE id = ?").get(tournamentId) as
    | { id: number; name: string; status: string; max_participants: number; entry_points: number }
    | undefined;

  if (!tournament) redirect("/tournaments?error=Turnamen+tidak+ditemukan");
  if (tournament.status !== "registration") {
    redirect(`/tournaments/${tournamentId}?error=Pendaftaran+turnamen+sudah+ditutup`);
  }

  const count = db
    .prepare("SELECT COUNT(*) AS count FROM tournament_participants WHERE tournament_id = ?")
    .get(tournamentId) as { count: number };
  if (count.count >= tournament.max_participants) {
    redirect(`/tournaments/${tournamentId}?error=Slot+turnamen+sudah+penuh`);
  }

  const existing = db
    .prepare("SELECT id FROM tournament_participants WHERE tournament_id = ? AND user_id = ?")
    .get(tournamentId, user.id);
  if (existing) redirect(`/tournaments/${tournamentId}?error=Kamu+sudah+terdaftar`);

  if (tournament.entry_points > 0) {
    const fresh = db.prepare("SELECT points FROM users WHERE id = ?").get(user.id) as { points: number };
    if (fresh.points < tournament.entry_points) {
      redirect(`/tournaments/${tournamentId}?error=Poin+kamu+belum+cukup+untuk+entry+fee`);
    }
    transaction(() => {
      db.prepare("INSERT INTO tournament_participants (tournament_id, user_id) VALUES (?, ?)").run(
        tournamentId,
        user.id,
      );
      awardPoints(user.id, -tournament.entry_points, "adjustment", `Entry fee: ${tournament.name}`, {});
    });
  } else {
    db.prepare("INSERT INTO tournament_participants (tournament_id, user_id) VALUES (?, ?)").run(
      tournamentId,
      user.id,
    );
  }

  revalidatePath(`/tournaments/${tournamentId}`);
  revalidatePath("/tournaments");
  redirect(`/tournaments/${tournamentId}?ok=Berhasil+daftar+turnamen!+Good+luck.`);
}

export async function unregisterTournamentAction(formData: FormData) {
  const user = await requireUser();
  const tournamentId = Number(formData.get("tournamentId"));

  const tournament = db.prepare("SELECT status FROM tournaments WHERE id = ?").get(tournamentId) as
    | { status: string }
    | undefined;
  if (!tournament || tournament.status !== "registration") {
    redirect(`/tournaments/${tournamentId}?error=Pendaftaran+sudah+ditutup`);
  }

  db.prepare("DELETE FROM tournament_participants WHERE tournament_id = ? AND user_id = ?").run(
    tournamentId,
    user.id,
  );

  revalidatePath(`/tournaments/${tournamentId}`);
  revalidatePath("/tournaments");
  redirect(`/tournaments/${tournamentId}?ok=Kamu+batal+daftar+turnamen`);
}
