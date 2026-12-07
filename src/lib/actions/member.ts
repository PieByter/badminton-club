"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hashPassword, invalidateOtherSessions, requireUser, verifyPassword } from "@/lib/auth";
import { db, transaction } from "@/lib/db";
import { awardPoints } from "@/lib/points";
import { getPet } from "@/lib/pets";
import { AVATAR_COLOR_KEYS } from "@/lib/tiers";
import { isInternalPath } from "@/lib/utils";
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
    db.prepare(
      "DELETE FROM session_court_assignments WHERE session_id = ? AND user_id = ?",
    ).run(sessionId, user.id);
    db.prepare(
      `DELETE FROM session_round_assignments
       WHERE user_id = ? AND round_id IN (SELECT id FROM session_rounds WHERE session_id = ?)`,
    ).run(user.id, sessionId);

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
  revalidatePath(`/admin/sessions/${sessionId}`);
  redirect(`/sessions/${sessionId}?ok=Kamu+keluar+dari+sesi.+Slot+diberikan+ke+waitlist+berikutnya.`);
}

const profileSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(60, "Nama maksimal 60 karakter"),
  caption: z.string().trim().max(160, "Caption maksimal 160 karakter"),
  avatarColor: z.string().refine((value) => AVATAR_COLOR_KEYS.includes(value), "Warna tidak valid"),
  gender: z.enum(["male", "female", "unknown"], { message: "Jenis kelamin tidak valid" }),
});

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    caption: formData.get("caption"),
    avatarColor: formData.get("avatarColor"),
    gender: formData.get("gender"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  db.prepare("UPDATE users SET name = ?, caption = ?, avatar_color = ?, gender = ? WHERE id = ?").run(
    parsed.data.name,
    parsed.data.caption,
    parsed.data.avatarColor,
    parsed.data.gender,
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

function revalidateCosmetics(userId: number) {
  revalidatePath("/rewards");
  revalidatePath("/profile");
  revalidatePath("/leaderboard");
  revalidatePath(`/players/${userId}`);
  revalidatePath("/");
  revalidatePath("/", "layout");
}

function withMessage(path: string, key: "ok" | "error", message: string) {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}${key}=${encodeURIComponent(message)}`;
}

export async function purchaseCosmeticAction(formData: FormData) {
  const user = await requireUser();
  const rewardId = Number(formData.get("rewardId"));

  const reward = db
    .prepare("SELECT id, name, kind, cost_points FROM rewards WHERE id = ? AND active = 1")
    .get(rewardId) as
    | { id: number; name: string; kind: "frame" | "title" | "pet" | "background"; cost_points: number }
    | undefined;

  if (!reward) redirect("/rewards?error=Item+tidak+tersedia");

  const owned = db
    .prepare("SELECT id FROM user_items WHERE user_id = ? AND reward_id = ?")
    .get(user.id, reward.id);
  if (owned) redirect("/rewards?error=Kamu+sudah+memiliki+item+ini");

  const fresh = db.prepare("SELECT points FROM users WHERE id = ?").get(user.id) as { points: number };
  if (fresh.points < reward.cost_points) {
    redirect("/rewards?error=Poin+kamu+belum+cukup+untuk+item+ini");
  }

  transaction(() => {
    // Satu item aktif per kategori: frame, title, atau pet.
    db.prepare(
      `UPDATE user_items SET equipped = 0
       WHERE user_id = ?
         AND reward_id IN (SELECT id FROM rewards WHERE kind = ?)`,
    ).run(user.id, reward.kind);

    db.prepare("INSERT INTO user_items (user_id, reward_id, equipped) VALUES (?, ?, 1)").run(
      user.id,
      reward.id,
    );

    const redemption = db
      .prepare(
        "INSERT INTO redemptions (user_id, reward_id, cost_points, status, note, processed_at) VALUES (?, ?, ?, 'fulfilled', ?, datetime('now'))",
      )
      .run(user.id, reward.id, reward.cost_points, "Pembelian cosmetics");

    awardPoints(user.id, -reward.cost_points, "redemption", `Beli: ${reward.name}`, {
      redemptionId: Number(redemption.lastInsertRowid),
    });
  });

  revalidateCosmetics(user.id);
  const message =
    reward.kind === "background"
      ? `${reward.name} dibeli! Upload fotomu di Banner Studio pada halaman profil.`
      : `${reward.name} dibeli & langsung dipasang!`;
  redirect(
    reward.kind === "background"
      ? `/profile?ok=${encodeURIComponent(message)}`
      : `/rewards?ok=${encodeURIComponent(message)}`,
  );
}

export async function equipCosmeticAction(formData: FormData) {
  const user = await requireUser();
  const itemId = Number(formData.get("itemId"));
  const equip = String(formData.get("equip")) === "1";
  const redirectToRaw = String(formData.get("redirectTo") ?? "/profile");
  const redirectTo = isInternalPath(redirectToRaw) ? redirectToRaw : "/profile";

  const item = db
    .prepare(
      `SELECT ui.id, r.kind, r.name
       FROM user_items ui
       JOIN rewards r ON r.id = ui.reward_id
       WHERE ui.id = ? AND ui.user_id = ?`,
    )
    .get(itemId, user.id) as { id: number; kind: "frame" | "title" | "pet" | "background"; name: string } | undefined;

  if (!item) redirect(withMessage(redirectTo, "error", "Item tidak ditemukan"));

  transaction(() => {
    if (equip) {
      db.prepare(
        `UPDATE user_items SET equipped = 0
         WHERE user_id = ?
           AND reward_id IN (SELECT id FROM rewards WHERE kind = ?)`,
      ).run(user.id, item.kind);
      db.prepare("UPDATE user_items SET equipped = 1 WHERE id = ? AND user_id = ?").run(item.id, user.id);
    } else {
      db.prepare("UPDATE user_items SET equipped = 0 WHERE id = ? AND user_id = ?").run(item.id, user.id);
    }
  });

  revalidateCosmetics(user.id);
  redirect(
    withMessage(redirectTo, "ok", equip ? `${item.name} dipasang.` : `${item.name} dilepas.`),
  );
}

export async function setPetVariantAction(formData: FormData) {
  const user = await requireUser();
  const itemId = Number(formData.get("itemId"));
  const variantRaw = Number(formData.get("variant"));
  const redirectToRaw = String(formData.get("redirectTo") ?? "/profile");
  const redirectTo = isInternalPath(redirectToRaw) ? redirectToRaw : "/profile";

  const item = db
    .prepare(
      `SELECT ui.id, r.name, r.payload
       FROM user_items ui
       JOIN rewards r ON r.id = ui.reward_id
       WHERE ui.id = ? AND ui.user_id = ? AND r.kind = 'pet'`,
    )
    .get(itemId, user.id) as { id: number; name: string; payload: string } | undefined;

  if (!item) redirect(withMessage(redirectTo, "error", "Pet tidak ditemukan"));

  const species = getPet(item.payload);
  const count = species.variants.length;
  if (count === 0) redirect(withMessage(redirectTo, "error", "Pet ini tidak punya varian"));

  const variant = Number.isFinite(variantRaw)
    ? Math.min(Math.max(0, Math.round(variantRaw)), count - 1)
    : 0;

  transaction(() => {
    db.prepare(
      `UPDATE user_items SET equipped = 0
       WHERE user_id = ?
         AND reward_id IN (SELECT id FROM rewards WHERE kind = 'pet')`,
    ).run(user.id);
    db.prepare("UPDATE user_items SET variant = ?, equipped = 1 WHERE id = ? AND user_id = ?").run(
      variant,
      item.id,
      user.id,
    );
  });

  revalidateCosmetics(user.id);
  redirect(
    withMessage(redirectTo, "ok", `${item.name}: ${species.variants[variant].name} dipasang.`),
  );
}

export async function updateBannerAction(formData: FormData) {
  const user = await requireUser();
  const remove = String(formData.get("remove") ?? "") === "1";
  const positionRaw = Number(formData.get("position"));
  const position = Number.isFinite(positionRaw) ? Math.min(100, Math.max(0, Math.round(positionRaw))) : 50;
  const photo = remove ? "" : String(formData.get("photo") ?? "");

  const ownsBackground = db
    .prepare(
      `SELECT 1
       FROM user_items ui
       JOIN rewards r ON r.id = ui.reward_id
       WHERE ui.user_id = ? AND r.kind = 'background'
       LIMIT 1`,
    )
    .get(user.id);
  if (!ownsBackground) {
    redirect(`/profile?error=${encodeURIComponent("Redeem background dulu sebelum upload foto banner.")}`);
  }

  if (photo && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(photo)) {
    redirect(`/profile?error=${encodeURIComponent("Format foto banner tidak valid. Gunakan JPG, PNG, atau WebP.")}`);
  }
  if (photo.length > 900_000) {
    redirect(`/profile?error=${encodeURIComponent("Foto banner terlalu besar setelah dikompres. Coba foto lain.")}`);
  }

  db.prepare(
    `INSERT INTO user_banners (user_id, photo, position, updated_at)
     VALUES (?, ?, ?, datetime('now'))
     ON CONFLICT(user_id) DO UPDATE SET
       photo = excluded.photo,
       position = excluded.position,
       updated_at = datetime('now')`,
  ).run(user.id, photo, position);

  revalidatePath("/profile");
  revalidatePath(`/players/${user.id}`);
  revalidatePath("/rewards");
  redirect(
    `/profile?ok=${encodeURIComponent(remove ? "Foto banner dihapus." : "Banner berhasil diperbarui.")}`,
  );
}

export async function requestMembershipAction(formData: FormData) {
  const user = await requireUser();
  const planId = Number(formData.get("planId"));
  const method = String(formData.get("method") ?? "transfer");
  const note = String(formData.get("note") ?? "").trim().slice(0, 200);

  if (!["cash", "transfer", "qris"].includes(method)) {
    redirect("/membership?error=Metode+pembayaran+tidak+valid");
  }

  const plan = db.prepare("SELECT * FROM membership_plans WHERE id = ? AND active = 1").get(planId) as
    | { id: number; name: string; price: number; duration_days: number }
    | undefined;
  if (!plan) redirect("/membership?error=Paket+membership+tidak+ditemukan");
  if (plan.price <= 0) redirect("/membership?error=Paket+Basic+sudah+aktif+otomatis");

  const pending = db
    .prepare("SELECT id FROM payments WHERE user_id = ? AND type = 'membership' AND status = 'pending' LIMIT 1")
    .get(user.id);
  if (pending) redirect("/membership?error=Masih+ada+pengajuan+membership+yang+menunggu+verifikasi");

  const active = db
    .prepare(
      `SELECT m.id FROM memberships m
       WHERE m.user_id = ? AND m.status = 'active' AND m.plan_id = ?
         AND (m.ends_at IS NULL OR m.ends_at >= datetime('now'))
       LIMIT 1`,
    )
    .get(user.id, plan.id);
  if (active) redirect("/membership?error=Kamu+sudah+aktif+di+paket+ini");

  const invoiceNo = `INV-${new Date().getFullYear()}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;

  transaction(() => {
    const payment = db
      .prepare(
        `INSERT INTO payments (invoice_no, user_id, type, reference_id, amount, method, status, note)
         VALUES (?, ?, 'membership', ?, ?, ?, 'pending', ?)`,
      )
      .run(invoiceNo, user.id, plan.id, plan.price, method, note);

    db.prepare(
      `INSERT INTO memberships (user_id, plan_id, payment_id, status)
       VALUES (?, ?, ?, 'pending')`,
    ).run(user.id, plan.id, Number(payment.lastInsertRowid));
  });

  revalidatePath("/membership");
  revalidatePath("/admin/memberships");
  revalidatePath("/admin");
  redirect(
    `/membership?ok=${encodeURIComponent(
      `Pengajuan ${plan.name} terkirim. Invoice ${invoiceNo}. Selesaikan pembayaran, lalu admin akan verifikasi.`,
    )}`,
  );
}

export async function registerTournamentAction(formData: FormData) {
  const user = await requireUser();
  const tournamentId = Number(formData.get("tournamentId"));

  const tournament = db.prepare("SELECT * FROM tournaments WHERE id = ?").get(tournamentId) as
    | { id: number; name: string; status: string; format: string; max_participants: number; entry_points: number }
    | undefined;

  if (!tournament) redirect("/tournaments?error=Turnamen+tidak+ditemukan");
  if (tournament.format === "team") {
    redirect(`/tournaments/${tournamentId}?error=Pendaftaran+tim+dikelola+admin+klub`);
  }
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
