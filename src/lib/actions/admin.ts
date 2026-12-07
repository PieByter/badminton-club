"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db, transaction } from "@/lib/db";
import { isBannerTheme } from "@/lib/banners";
import { FRAME_KEYS } from "@/lib/cosmetics";
import type { CosmeticKind } from "@/lib/cosmetics";
import { isPetKey } from "@/lib/pets";
import { getDefaultRewardName } from "@/lib/reward-defaults";
import { countSetWins, serializeMatchSets, type MatchSet } from "@/lib/match-sets";
import { calculateMmr } from "@/lib/mmr";
import { awardPoints } from "@/lib/points";
import { parseTeamFormat, serializeTeamFormat, teamFormatQuota } from "@/lib/team-format";
import { isInternalPath } from "@/lib/utils";
import type { ActionState } from "./types";

/* ------------------------------- members -------------------------------- */

function sqlDate(date: Date) {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

export async function approveUserAction(formData: FormData) {
  await requireAdmin();
  const userId = Number(formData.get("userId"));

  const user = db.prepare("SELECT status FROM users WHERE id = ?").get(userId) as { status: string } | undefined;
  if (!user || user.status !== "pending") {
    redirect("/admin/approvals?error=Anggota+tidak+menunggu+approval");
  }

  db.prepare("UPDATE users SET status = 'approved', approved_at = datetime('now') WHERE id = ? AND status = 'pending'").run(
    userId,
  );

  const hasMembership = db
    .prepare("SELECT id FROM memberships WHERE user_id = ? AND status IN ('active', 'pending') LIMIT 1")
    .get(userId);
  if (!hasMembership) {
    const basic = db.prepare("SELECT id, duration_days FROM membership_plans WHERE name = 'Basic' LIMIT 1").get() as
      | { id: number; duration_days: number }
      | undefined;
    if (basic) {
      const now = new Date();
      const ends = new Date(now.getTime() + basic.duration_days * 86_400_000);
      db.prepare(
        `INSERT INTO memberships (user_id, plan_id, status, starts_at, ends_at, created_at, updated_at)
         VALUES (?, ?, 'active', ?, ?, datetime('now'), datetime('now'))`,
      ).run(userId, basic.id, sqlDate(now), sqlDate(ends));
    }
  }

  revalidatePath("/admin");
  revalidatePath("/admin/approvals");
  revalidatePath("/admin/players");
  revalidatePath("/admin/memberships");
  revalidatePath("/leaderboard");
  revalidatePath("/membership");
  redirect("/admin/approvals?ok=Anggota+berhasil+di-approve");
}

export async function rejectUserAction(formData: FormData) {
  await requireAdmin();
  const userId = Number(formData.get("userId"));
  db.prepare("UPDATE users SET status = 'rejected' WHERE id = ? AND status = 'pending'").run(userId);
  revalidatePath("/admin");
  revalidatePath("/admin/approvals");
  redirect("/admin/approvals?ok=Pendaftaran+ditolak");
}

export async function reactivateUserAction(formData: FormData) {
  await requireAdmin();
  const userId = Number(formData.get("userId"));
  db.prepare("UPDATE users SET status = 'approved', approved_at = COALESCE(approved_at, datetime('now')) WHERE id = ?").run(
    userId,
  );
  revalidatePath("/admin/players");
  revalidatePath("/admin/approvals");
  redirect("/admin/approvals?ok=Akun+diaktifkan+kembali");
}

export async function updateUserGenderAction(formData: FormData) {
  await requireAdmin();
  const userId = Number(formData.get("userId"));
  const gender = String(formData.get("gender") ?? "");
  if (!["male", "female", "unknown"].includes(gender)) {
    redirect("/admin/players?error=Gender+tidak+valid");
  }
  db.prepare("UPDATE users SET gender = ? WHERE id = ?").run(gender, userId);
  revalidatePath("/admin/players");
  revalidatePath("/admin/tournaments");
  redirect("/admin/players?ok=Gender+anggota+diperbarui");
}

const adjustSchema = z.object({
  userId: z.coerce.number().int().positive(),
  amount: z.coerce.number().int().min(-1000).max(1000).refine((value) => value !== 0, "Jumlah tidak boleh 0"),
  reason: z.string().trim().min(3, "Alasan minimal 3 karakter").max(120),
  redirectTo: z.string().optional(),
});

export async function adjustPointsAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = adjustSchema.safeParse({
    userId: formData.get("userId"),
    amount: formData.get("amount"),
    reason: formData.get("reason"),
    redirectTo: formData.get("redirectTo"),
  });

  if (!parsed.success) {
    redirect(`/admin/players?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Data tidak valid")}`);
  }

  const user = db.prepare("SELECT id, points, name FROM users WHERE id = ?").get(parsed.data.userId) as
    | { id: number; points: number; name: string }
    | undefined;
  if (!user) redirect("/admin/players?error=Anggota+tidak+ditemukan");

  if (user.points + parsed.data.amount < 0) {
    redirect("/admin/players?error=Poin+anggota+tidak+cukup+untuk+potongan+ini");
  }

  awardPoints(user.id, parsed.data.amount, parsed.data.amount > 0 ? "bonus" : "adjustment", parsed.data.reason, {
    createdBy: admin.id,
  });

  revalidatePath("/admin/players");
  revalidatePath("/admin");
  revalidatePath("/leaderboard");
  revalidatePath("/profile");
  revalidatePath(`/players/${user.id}`);

  const target = isInternalPath(parsed.data.redirectTo) ? parsed.data.redirectTo! : "/admin/players";
  redirect(`${target}?ok=Poin+${encodeURIComponent(user.name)}+berhasil+disesuaikan`);
}

/* ------------------------------- payments -------------------------------- */

export async function verifyPaymentAction(formData: FormData) {
  const admin = await requireAdmin();
  const paymentId = Number(formData.get("paymentId"));
  const action = String(formData.get("action"));
  const adminNote = String(formData.get("adminNote") ?? "").trim().slice(0, 200);

  const payment = db.prepare("SELECT * FROM payments WHERE id = ?").get(paymentId) as
    | {
        id: number;
        user_id: number;
        type: string;
        reference_id: number | null;
        status: string;
        amount: number;
      }
    | undefined;

  if (!payment || payment.status !== "pending") {
    redirect("/admin/memberships?error=Pembayaran+tidak+ditemukan+atau+sudah+diproses");
  }

  if (action === "verify") {
    transaction(() => {
      db.prepare(
        "UPDATE payments SET status = 'paid', paid_at = datetime('now'), verified_by = ?, admin_note = ? WHERE id = ?",
      ).run(admin.id, adminNote, payment.id);

      const membership = db
        .prepare("SELECT * FROM memberships WHERE payment_id = ? ORDER BY id DESC LIMIT 1")
        .get(payment.id) as
        | { id: number; user_id: number; plan_id: number; status: string }
        | undefined;

      if (membership) {
        const plan = db.prepare("SELECT duration_days FROM membership_plans WHERE id = ?").get(membership.plan_id) as
          | { duration_days: number }
          | undefined;
        if (plan) {
          const now = new Date();
          const ends = new Date(now.getTime() + plan.duration_days * 86_400_000);
          db.prepare(
            "UPDATE memberships SET status = 'expired', updated_at = datetime('now') WHERE user_id = ? AND status = 'active' AND id != ?",
          ).run(membership.user_id, membership.id);
          db.prepare(
            `UPDATE memberships
             SET status = 'active', starts_at = ?, ends_at = ?, updated_at = datetime('now')
             WHERE id = ?`,
          ).run(sqlDate(now), sqlDate(ends), membership.id);
        }
      }
    });
  } else if (action === "reject") {
    transaction(() => {
      db.prepare(
        "UPDATE payments SET status = 'rejected', verified_by = ?, admin_note = ? WHERE id = ?",
      ).run(admin.id, adminNote || "Pembayaran ditolak admin", payment.id);
      db.prepare("UPDATE memberships SET status = 'cancelled', updated_at = datetime('now') WHERE payment_id = ?").run(
        payment.id,
      );
    });
  } else {
    redirect("/admin/memberships?error=Aksi+tidak+valid");
  }

  revalidatePath("/admin/memberships");
  revalidatePath("/admin");
  revalidatePath("/membership");
  revalidatePath("/profile");
  redirect("/admin/memberships?ok=Pembayaran+berhasil+diproses");
}

/* ------------------------------- sessions -------------------------------- */

const sessionSchema = z
  .object({
    title: z.string().trim().min(3, "Judul minimal 3 karakter").max(80),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tidak valid"),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Jam mulai tidak valid"),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "Jam selesai tidak valid"),
    venue: z.string().trim().min(2, "Venue minimal 2 karakter").max(80),
    court: z.string().trim().max(40).optional(),
    address: z.string().trim().max(200, "Alamat maksimal 200 karakter").optional(),
    mapUrl: z.string().trim().max(500, "Link maps terlalu panjang").optional(),
    capacity: z.coerce.number().int().min(2, "Kapasitas minimal 2").max(60, "Kapasitas maksimal 60"),
    courtCount: z.coerce.number().int().min(1, "Jumlah lapangan minimal 1").max(12, "Maksimal 12 lapangan").optional(),
    noShowFine: z.coerce.number().int().min(0, "Denda tidak boleh negatif").max(1_000_000).optional(),
    level: z.enum(["all", "beginner", "intermediate", "advanced"]),
    notes: z.string().trim().max(500).optional(),
  })
  .refine((data) => data.startTime < data.endTime, {
    path: ["endTime"],
    message: "Jam selesai harus setelah jam mulai",
  });

export async function createSessionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = sessionSchema.safeParse({
    title: formData.get("title"),
    date: formData.get("date"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    venue: formData.get("venue"),
    court: formData.get("court"),
    address: formData.get("address"),
    mapUrl: formData.get("mapUrl"),
    capacity: formData.get("capacity"),
    courtCount: formData.get("courtCount") || 1,
    noShowFine: formData.get("noShowFine") || 0,
    level: formData.get("level"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data sesi tidak valid" };
  }

  const data = parsed.data;
  const mapUrl = data.mapUrl ?? "";
  if (mapUrl && !/^https?:\/\//i.test(mapUrl)) {
    return { error: "Link Maps harus diawali http:// atau https://" };
  }

  const result = db
    .prepare(
      `INSERT INTO play_sessions (title, date, start_time, end_time, venue, court, address, map_url, capacity, court_count, no_show_fine, level, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.title,
      data.date,
      data.startTime,
      data.endTime,
      data.venue,
      data.court ?? "",
      data.address ?? "",
      mapUrl,
      data.capacity,
      data.courtCount ?? 1,
      data.noShowFine ?? 0,
      data.level,
      data.notes ?? "",
      admin.id,
    );

  revalidatePath("/sessions");
  revalidatePath("/");
  revalidatePath("/admin/sessions");
  redirect(`/admin/sessions/${Number(result.lastInsertRowid)}?ok=Sesi+berhasil+dibuat`);
}

export async function updateSessionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  if (!Number.isInteger(sessionId) || sessionId <= 0) {
    return { error: "Sesi tidak valid" };
  }

  const parsed = sessionSchema.safeParse({
    title: formData.get("title"),
    date: formData.get("date"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    venue: formData.get("venue"),
    court: formData.get("court"),
    address: formData.get("address"),
    mapUrl: formData.get("mapUrl"),
    capacity: formData.get("capacity"),
    courtCount: formData.get("courtCount") || 1,
    noShowFine: formData.get("noShowFine") || 0,
    level: formData.get("level"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data sesi tidak valid" };
  }

  const data = parsed.data;
  const mapUrl = data.mapUrl ?? "";
  if (mapUrl && !/^https?:\/\//i.test(mapUrl)) {
    return { error: "Link Maps harus diawali http:// atau https://" };
  }

  const session = db.prepare("SELECT id FROM play_sessions WHERE id = ?").get(sessionId);
  if (!session) return { error: "Sesi tidak ditemukan" };

  const joined = db
    .prepare("SELECT COUNT(*) AS count FROM session_players WHERE session_id = ? AND status IN ('joined', 'attended')")
    .get(sessionId) as { count: number };
  if (data.capacity < joined.count) {
    return { error: `Kapasitas tidak boleh kurang dari ${joined.count} peserta yang sudah join` };
  }

  db.prepare(
    `UPDATE play_sessions
     SET title = ?, date = ?, start_time = ?, end_time = ?, venue = ?, court = ?,
         address = ?, map_url = ?, capacity = ?, court_count = ?, no_show_fine = ?, level = ?, notes = ?
     WHERE id = ?`,
  ).run(
    data.title,
    data.date,
    data.startTime,
    data.endTime,
    data.venue,
    data.court ?? "",
    data.address ?? "",
    mapUrl,
    data.capacity,
    data.courtCount ?? 1,
    data.noShowFine ?? 0,
    data.level,
    data.notes ?? "",
    sessionId,
  );

  db.prepare("DELETE FROM session_court_assignments WHERE session_id = ? AND court_no > ?").run(
    sessionId,
    data.courtCount ?? 1,
  );
  db.prepare(
    `DELETE FROM session_round_assignments
     WHERE court_no > ? AND round_id IN (SELECT id FROM session_rounds WHERE session_id = ?)`,
  ).run(data.courtCount ?? 1, sessionId);

  revalidatePath("/sessions");
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/admin/sessions");
  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath("/");
  redirect(`/admin/sessions/${sessionId}?ok=Jadwal+berhasil+diperbarui`);
}

export async function setSessionStatusAction(formData: FormData) {
  await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  const status = String(formData.get("status"));
  if (!["open", "closed", "completed", "cancelled"].includes(status)) {
    redirect(`/admin/sessions/${sessionId}?error=Status+tidak+valid`);
  }

  db.prepare("UPDATE play_sessions SET status = ? WHERE id = ?").run(status, sessionId);
  revalidatePath("/sessions");
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath("/admin/sessions");
  revalidatePath("/");
  redirect(`/admin/sessions/${sessionId}?ok=Status+sesi+diperbarui`);
}

export async function markAttendanceAction(formData: FormData) {
  const admin = await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  const userId = Number(formData.get("userId"));

  const session = db.prepare("SELECT id, title FROM play_sessions WHERE id = ?").get(sessionId) as
    | { id: number; title: string }
    | undefined;
  if (!session) redirect("/admin/sessions?error=Sesi+tidak+ditemukan");

  const member = db
    .prepare("SELECT id FROM users WHERE id = ? AND status = 'approved'")
    .get(userId);
  if (!member) redirect(`/admin/sessions/${sessionId}?error=Anggota+tidak+valid`);

  const existing = db
    .prepare("SELECT id, status FROM session_players WHERE session_id = ? AND user_id = ?")
    .get(sessionId, userId) as { id: number; status: string } | undefined;

  const alreadyAwarded = db
    .prepare(
      "SELECT id FROM points_ledger WHERE user_id = ? AND session_id = ? AND type = 'attendance' LIMIT 1",
    )
    .get(userId, sessionId);

  transaction(() => {
    if (existing) {
      db.prepare("UPDATE session_players SET status = 'attended' WHERE id = ?").run(existing.id);
    } else {
      db.prepare("INSERT INTO session_players (session_id, user_id, status) VALUES (?, ?, 'attended')").run(
        sessionId,
        userId,
      );
    }
    db.prepare(
      "DELETE FROM session_fines WHERE session_id = ? AND user_id = ? AND status = 'unpaid'",
    ).run(sessionId, userId);
    if (!alreadyAwarded) {
      awardPoints(userId, 10, "attendance", `Hadir sesi: ${session.title}`, {
        sessionId,
        createdBy: admin.id,
      });
    }
  });

  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/profile");
  revalidatePath("/admin");
  redirect(`/admin/sessions/${sessionId}?ok=Kehadiran+ditandai`);
}

export async function markNoShowAction(formData: FormData) {
  const admin = await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  const userId = Number(formData.get("userId"));

  const session = db
    .prepare("SELECT id, title, no_show_fine FROM play_sessions WHERE id = ?")
    .get(sessionId) as { id: number; title: string; no_show_fine: number } | undefined;
  if (!session) redirect("/admin/sessions?error=Sesi+tidak+ditemukan");

  const player = db
    .prepare("SELECT id, status FROM session_players WHERE session_id = ? AND user_id = ?")
    .get(sessionId, userId) as { id: number; status: string } | undefined;
  if (!player) {
    redirect(`/admin/sessions/${sessionId}?error=Peserta+tidak+terdaftar+di+sesi+ini`);
  }
  if (player.status === "attended") {
    redirect(
      `/admin/sessions/${sessionId}?error=${encodeURIComponent("Peserta sudah ditandai hadir. Koreksi kehadiran belum didukung otomatis.")}`,
    );
  }
  if (player.status === "waitlist") {
    redirect(
      `/admin/sessions/${sessionId}?error=${encodeURIComponent("Peserta waitlist tidak memenuhi slot, jadi tidak dikenai denda.")}`,
    );
  }
  if (player.status !== "joined" && player.status !== "absent") {
    redirect(
      `/admin/sessions/${sessionId}?error=${encodeURIComponent("Status peserta ini tidak bisa ditandai no-show.")}`,
    );
  }

  transaction(() => {
    db.prepare("UPDATE session_players SET status = 'absent' WHERE id = ?").run(player.id);
    db.prepare(
      "DELETE FROM session_court_assignments WHERE session_id = ? AND user_id = ?",
    ).run(sessionId, userId);
    db.prepare(
      `DELETE FROM session_round_assignments
       WHERE user_id = ? AND round_id IN (SELECT id FROM session_rounds WHERE session_id = ?)`,
    ).run(userId, sessionId);

    if (session.no_show_fine > 0) {
      const existing = db
        .prepare("SELECT id, status FROM session_fines WHERE session_id = ? AND user_id = ?")
        .get(sessionId, userId) as { id: number; status: string } | undefined;
      if (!existing) {
        db.prepare(
          `INSERT INTO session_fines (session_id, user_id, amount, reason, status, note, created_by)
           VALUES (?, ?, ?, 'No-show', 'unpaid', 'Dibuat otomatis saat ditandai tidak hadir', ?)`,
        ).run(sessionId, userId, session.no_show_fine, admin.id);
      } else if (existing.status === "unpaid") {
        db.prepare(
          `UPDATE session_fines
           SET amount = ?, reason = 'No-show', status = 'unpaid', note = 'Diperbarui dari nominal denda sesi'
           WHERE id = ?`,
        ).run(session.no_show_fine, existing.id);
      }
    } else {
      db.prepare(
        "DELETE FROM session_fines WHERE session_id = ? AND user_id = ? AND status = 'unpaid'",
      ).run(sessionId, userId);
    }
  });

  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/profile");
  revalidatePath("/admin");
  redirect(
    `/admin/sessions/${sessionId}?ok=${encodeURIComponent(
      session.no_show_fine > 0
        ? `Peserta ditandai tidak hadir. Denda ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(session.no_show_fine)} dibuat.`
        : "Peserta ditandai tidak hadir.",
    )}`,
  );
}

export async function setSessionNoShowFineAction(formData: FormData) {
  const admin = await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  const amount = Number(formData.get("amount"));

  if (!Number.isInteger(amount) || amount < 0 || amount > 1_000_000) {
    redirect(`/admin/sessions/${sessionId}?error=Nominal+denda+tidak+valid`);
  }

  const session = db.prepare("SELECT id FROM play_sessions WHERE id = ?").get(sessionId);
  if (!session) redirect("/admin/sessions?error=Sesi+tidak+ditemukan");

  transaction(() => {
    db.prepare("UPDATE play_sessions SET no_show_fine = ? WHERE id = ?").run(amount, sessionId);

    if (amount === 0) {
      db.prepare("DELETE FROM session_fines WHERE session_id = ? AND status = 'unpaid'").run(sessionId);
      return;
    }

    const absentPlayers = db
      .prepare("SELECT user_id FROM session_players WHERE session_id = ? AND status = 'absent'")
      .all(sessionId) as unknown as { user_id: number }[];
    for (const player of absentPlayers) {
      const existing = db
        .prepare("SELECT id, status FROM session_fines WHERE session_id = ? AND user_id = ?")
        .get(sessionId, player.user_id) as { id: number; status: string } | undefined;
      if (!existing) {
        db.prepare(
          `INSERT INTO session_fines (session_id, user_id, amount, reason, status, note, created_by)
           VALUES (?, ?, ?, 'No-show', 'unpaid', 'Dibuat saat nominal denda sesi diatur', ?)`,
        ).run(sessionId, player.user_id, amount, admin.id);
      } else if (existing.status === "unpaid") {
        db.prepare(
          "UPDATE session_fines SET amount = ?, status = 'unpaid' WHERE id = ?",
        ).run(amount, existing.id);
      }
    }
  });

  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/profile");
  redirect(`/admin/sessions/${sessionId}?ok=Nominal+denda+no-show+diperbarui`);
}

export async function addSessionGuestAction(formData: FormData) {
  const admin = await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  const name = String(formData.get("name") ?? "").trim().slice(0, 60);
  const note = String(formData.get("note") ?? "").trim().slice(0, 120);

  if (name.length < 2) {
    redirect(`/admin/sessions/${sessionId}?error=Nama+guest+minimal+2+karakter`);
  }
  const session = db.prepare("SELECT id FROM play_sessions WHERE id = ?").get(sessionId);
  if (!session) redirect("/admin/sessions?error=Sesi+tidak+ditemukan");

  db.prepare(
    "INSERT INTO session_guests (session_id, name, note, created_by) VALUES (?, ?, ?, ?)",
  ).run(sessionId, name, note, admin.id);

  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  redirect(`/admin/sessions/${sessionId}?ok=Guest+berhasil+ditambahkan`);
}

export async function removeSessionGuestAction(formData: FormData) {
  await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  const guestId = Number(formData.get("guestId"));
  db.prepare("DELETE FROM session_guests WHERE id = ? AND session_id = ?").run(guestId, sessionId);
  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  redirect(`/admin/sessions/${sessionId}?ok=Guest+dihapus`);
}

export async function setSessionFineStatusAction(formData: FormData) {
  await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  const fineId = Number(formData.get("fineId"));
  const status = String(formData.get("status"));

  if (!["unpaid", "paid", "waived"].includes(status)) {
    redirect(`/admin/sessions/${sessionId}?error=Status+denda+tidak+valid`);
  }

  const fine = db
    .prepare("SELECT id, user_id FROM session_fines WHERE id = ? AND session_id = ?")
    .get(fineId, sessionId) as { id: number; user_id: number } | undefined;
  if (!fine) redirect(`/admin/sessions/${sessionId}?error=Denda+tidak+ditemukan`);

  db.prepare("UPDATE session_fines SET status = ?, paid_at = ? WHERE id = ?").run(
    status,
    status === "paid" ? new Date().toISOString().slice(0, 19).replace("T", " ") : null,
    fine.id,
  );

  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/profile");
  redirect(`/admin/sessions/${sessionId}?ok=Status+denda+diperbarui`);
}

export async function saveCourtAssignmentsAction(formData: FormData) {
  const admin = await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));

  const session = db
    .prepare("SELECT id, court_count FROM play_sessions WHERE id = ?")
    .get(sessionId) as { id: number; court_count: number } | undefined;
  if (!session) redirect("/admin/sessions?error=Sesi+tidak+ditemukan");
  const eligibleRows = db
    .prepare(
      "SELECT user_id FROM session_players WHERE session_id = ? AND status IN ('joined', 'attended')",
    )
    .all(sessionId) as unknown as { user_id: number }[];
  const eligible = new Set(eligibleRows.map((row) => row.user_id));

  const assignments: Array<{ courtNo: number; slot: number; userId: number }> = [];
  const used = new Set<number>();

  for (let courtNo = 1; courtNo <= session.court_count; courtNo += 1) {
    for (let slot = 1; slot <= 4; slot += 1) {
      const raw = String(formData.get(`court-${courtNo}-slot-${slot}`) ?? "").trim();
      if (!raw) continue;
      const userId = Number(raw);
      if (!Number.isInteger(userId) || !eligible.has(userId)) {
        redirect(
          `/admin/sessions/${sessionId}?error=${encodeURIComponent("Pemain lapangan harus peserta sesi yang terdaftar/hadir")}`,
        );
      }
      if (used.has(userId)) {
        redirect(
          `/admin/sessions/${sessionId}?error=${encodeURIComponent("Satu pemain hanya bisa masuk satu slot lapangan")}`,
        );
      }
      used.add(userId);
      assignments.push({ courtNo, slot, userId });
    }
  }

  transaction(() => {
    db.prepare("DELETE FROM session_court_assignments WHERE session_id = ?").run(sessionId);
    for (const assignment of assignments) {
      db.prepare(
        `INSERT INTO session_court_assignments (session_id, court_no, slot, user_id, created_by)
         VALUES (?, ?, ?, ?, ?)`,
      ).run(sessionId, assignment.courtNo, assignment.slot, assignment.userId, admin.id);
    }
  });

  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  redirect(`/admin/sessions/${sessionId}?ok=Pembagian+lapangan+disimpan`);
}

export async function changeSessionCourtCountAction(formData: FormData) {
  await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  const delta = Number(formData.get("delta"));

  if (delta !== 1 && delta !== -1) {
    redirect(`/admin/sessions/${sessionId}?error=Perubahan+lapangan+tidak+valid`);
  }

  const session = db
    .prepare("SELECT id, court_count FROM play_sessions WHERE id = ?")
    .get(sessionId) as { id: number; court_count: number } | undefined;
  if (!session) redirect("/admin/sessions?error=Sesi+tidak+ditemukan");

  const nextCount = Math.min(12, Math.max(1, session.court_count + delta));
  transaction(() => {
    db.prepare("UPDATE play_sessions SET court_count = ? WHERE id = ?").run(nextCount, sessionId);
    if (nextCount < session.court_count) {
      db.prepare("DELETE FROM session_court_assignments WHERE session_id = ? AND court_no > ?").run(
        sessionId,
        nextCount,
      );
      db.prepare(
        `DELETE FROM session_round_assignments
         WHERE court_no > ? AND round_id IN (SELECT id FROM session_rounds WHERE session_id = ?)`,
      ).run(nextCount, sessionId);
    }
  });

  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  redirect(
    `/admin/sessions/${sessionId}?ok=${encodeURIComponent(
      delta === 1 ? `Lapangan ${nextCount} ditambahkan` : `Lapangan dikurangi ke ${nextCount}`,
    )}`,
  );
}

export async function createSessionRoundAction(formData: FormData) {
  const admin = await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  const label = String(formData.get("label") ?? "").trim().slice(0, 60);
  const startTime = String(formData.get("startTime") ?? "").trim();
  const endTime = String(formData.get("endTime") ?? "").trim();

  const session = db
    .prepare("SELECT id FROM play_sessions WHERE id = ?")
    .get(sessionId) as { id: number } | undefined;
  if (!session) redirect("/admin/sessions?error=Sesi+tidak+ditemukan");

  const timePattern = /^\d{2}:\d{2}$/;
  if ((startTime && !timePattern.test(startTime)) || (endTime && !timePattern.test(endTime))) {
    redirect(`/admin/sessions/${sessionId}?error=Format+jam+babak+tidak+valid`);
  }
  if (startTime && endTime && startTime >= endTime) {
    redirect(`/admin/sessions/${sessionId}?error=Jam+selesai+babak+harus+setelah+jam+mulai`);
  }

  const last = db
    .prepare("SELECT COALESCE(MAX(round_no), 0) AS last_no FROM session_rounds WHERE session_id = ?")
    .get(sessionId) as { last_no: number };
  const roundNo = last.last_no + 1;

  db.prepare(
    `INSERT INTO session_rounds (session_id, round_no, label, start_time, end_time, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(sessionId, roundNo, label || `Babak ${roundNo}`, startTime, endTime, admin.id);

  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  redirect(`/admin/sessions/${sessionId}?ok=${encodeURIComponent(`Babak ${roundNo} ditambahkan`)}`);
}

export async function deleteSessionRoundAction(formData: FormData) {
  await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  const roundId = Number(formData.get("roundId"));
  db.prepare("DELETE FROM session_rounds WHERE id = ? AND session_id = ?").run(roundId, sessionId);
  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  redirect(`/admin/sessions/${sessionId}?ok=Babak+dihapus`);
}

export async function saveSessionRoundAssignmentsAction(formData: FormData) {
  await requireAdmin();
  const sessionId = Number(formData.get("sessionId"));
  const roundId = Number(formData.get("roundId"));

  const round = db
    .prepare(
      `SELECT r.id, ps.court_count
       FROM session_rounds r
       JOIN play_sessions ps ON ps.id = r.session_id
       WHERE r.id = ? AND r.session_id = ?`,
    )
    .get(roundId, sessionId) as { id: number; court_count: number } | undefined;
  if (!round) redirect(`/admin/sessions/${sessionId}?error=Babak+tidak+ditemukan`);

  const eligibleRows = db
    .prepare(
      "SELECT user_id FROM session_players WHERE session_id = ? AND status IN ('joined', 'attended')",
    )
    .all(sessionId) as unknown as { user_id: number }[];
  const eligible = new Set(eligibleRows.map((row) => row.user_id));

  const assignments: Array<{ courtNo: number; slot: number; userId: number }> = [];
  const used = new Set<number>();

  for (let courtNo = 1; courtNo <= round.court_count; courtNo += 1) {
    for (let slot = 1; slot <= 4; slot += 1) {
      const raw = String(
        formData.get(`round-${roundId}-court-${courtNo}-slot-${slot}`) ?? "",
      ).trim();
      if (!raw) continue;
      const userId = Number(raw);
      if (!Number.isInteger(userId) || !eligible.has(userId)) {
        redirect(
          `/admin/sessions/${sessionId}?error=${encodeURIComponent("Pemain rotasi harus peserta sesi yang terdaftar/hadir")}`,
        );
      }
      if (used.has(userId)) {
        redirect(
          `/admin/sessions/${sessionId}?error=${encodeURIComponent("Satu pemain hanya boleh muncul sekali dalam satu babak")}`,
        );
      }
      used.add(userId);
      assignments.push({ courtNo, slot, userId });
    }
  }

  transaction(() => {
    db.prepare("DELETE FROM session_round_assignments WHERE round_id = ?").run(roundId);
    for (const assignment of assignments) {
      db.prepare(
        `INSERT INTO session_round_assignments (round_id, court_no, slot, user_id)
         VALUES (?, ?, ?, ?)`,
      ).run(roundId, assignment.courtNo, assignment.slot, assignment.userId);
    }
  });

  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  redirect(`/admin/sessions/${sessionId}?ok=Rotasi+babak+disimpan`);
}

const expenseSchema = z.object({
  sessionId: z.coerce.number().int().positive(),
  kind: z.enum(["shuttlecock", "court", "other"]),
  description: z.string().trim().min(2, "Deskripsi minimal 2 karakter").max(80),
  quantity: z.coerce.number().int().min(1, "Jumlah minimal 1").max(1000),
  unit: z.string().trim().min(1).max(10),
  unitCost: z.coerce.number().int().min(0, "Harga tidak boleh negatif").max(50_000_000),
  note: z.string().trim().max(200).optional(),
});

export async function logSessionExpenseAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = expenseSchema.safeParse({
    sessionId: formData.get("sessionId"),
    kind: formData.get("kind"),
    description: formData.get("description"),
    quantity: formData.get("quantity"),
    unit: formData.get("unit"),
    unitCost: formData.get("unitCost"),
    note: formData.get("note"),
  });

  if (!parsed.success) {
    const sessionId = String(formData.get("sessionId") ?? "");
    redirect(`/admin/sessions/${sessionId}?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Data tidak valid")}`);
  }

  const data = parsed.data;
  const session = db.prepare("SELECT id FROM play_sessions WHERE id = ?").get(data.sessionId);
  if (!session) redirect("/admin/sessions?error=Sesi+tidak+ditemukan");

  const paidByRaw = Number(formData.get("paidBy"));
  const paidBy = Number.isFinite(paidByRaw) && paidByRaw > 0 ? paidByRaw : null;

  db.prepare(
    `INSERT INTO session_expenses (session_id, kind, description, quantity, unit, unit_cost, total_cost, paid_by, note, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    data.sessionId,
    data.kind,
    data.description,
    data.quantity,
    data.unit,
    data.unitCost,
    data.quantity * data.unitCost,
    paidBy,
    data.note ?? "",
    admin.id,
  );

  revalidatePath(`/admin/sessions/${data.sessionId}`);
  revalidatePath(`/sessions/${data.sessionId}`);
  revalidatePath("/admin");
  redirect(`/admin/sessions/${data.sessionId}?ok=Pemakaian+berhasil+dicatat`);
}

export async function deleteSessionExpenseAction(formData: FormData) {
  await requireAdmin();
  const expenseId = Number(formData.get("expenseId"));
  const sessionId = Number(formData.get("sessionId"));
  db.prepare("DELETE FROM session_expenses WHERE id = ? AND session_id = ?").run(expenseId, sessionId);
  revalidatePath(`/admin/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}`);
  redirect(`/admin/sessions/${sessionId}?ok=Catatan+pemakaian+dihapus`);
}

const matchSchema = z.object({
  sessionId: z.coerce.number().int().optional(),
  tournamentId: z.coerce.number().int().optional(),
  format: z.enum(["singles", "doubles"]),
  team1p1: z.coerce.number().int().positive(),
  team1p2: z.coerce.number().int().positive().optional(),
  team2p1: z.coerce.number().int().positive(),
  team2p2: z.coerce.number().int().positive().optional(),
  courtNo: z.coerce.number().int().positive().optional(),
  note: z.string().trim().max(200).optional(),
});

export async function recordMatchAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = matchSchema.safeParse({
    sessionId: formData.get("sessionId") || undefined,
    tournamentId: formData.get("tournamentId") || undefined,
    format: formData.get("format"),
    team1p1: formData.get("team1p1") || undefined,
    team1p2: formData.get("team1p2") || undefined,
    team2p1: formData.get("team2p1") || undefined,
    team2p2: formData.get("team2p2") || undefined,
    courtNo: formData.get("courtNo") || undefined,
    note: formData.get("note"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data match tidak valid" };
  }

  const data = parsed.data;
  const ranked = String(formData.get("ranked") ?? "1") !== "0";
  const selectedWinner: 1 | 2 = String(formData.get("winner") ?? "1") === "2" ? 2 : 1;
  const score1Raw = String(formData.get("score1") ?? "").trim();
  const score2Raw = String(formData.get("score2") ?? "").trim();
  let score1: number | null = null;
  let score2: number | null = null;

  if (score1Raw !== "" || score2Raw !== "") {
    if (score1Raw === "" || score2Raw === "") {
      return { error: "Isi kedua skor atau kosongkan keduanya" };
    }
    score1 = Number(score1Raw);
    score2 = Number(score2Raw);
    if (
      !Number.isInteger(score1) ||
      !Number.isInteger(score2) ||
      score1 < 0 ||
      score1 > 99 ||
      score2 < 0 ||
      score2 > 99
    ) {
      return { error: "Skor harus angka 0–99" };
    }
    if (score1 === score2) {
      return { error: "Skor tidak boleh seri" };
    }
  }

  const sets: MatchSet[] = [];
  for (let setNo = 1; setNo <= 3; setNo += 1) {
    const rawA = String(formData.get(`set${setNo}a`) ?? "").trim();
    const rawB = String(formData.get(`set${setNo}b`) ?? "").trim();
    if (rawA === "" && rawB === "") continue;
    if (rawA === "" || rawB === "") {
      return { error: `Set ${setNo} harus diisi lengkap` };
    }
    const a = Number(rawA);
    const b = Number(rawB);
    if (
      !Number.isInteger(a) ||
      !Number.isInteger(b) ||
      a < 0 ||
      a > 99 ||
      b < 0 ||
      b > 99
    ) {
      return { error: `Skor set ${setNo} harus angka 0–99` };
    }
    if (a === b) {
      return { error: `Set ${setNo} tidak boleh seri` };
    }
    sets.push({ a, b });
  }

  const setWins = countSetWins(sets);
  if (sets.length > 0 && setWins.a === setWins.b) {
    return { error: "Detail set harus punya pemenang" };
  }

  let effectiveScore1 = score1 ?? 0;
  let effectiveScore2 = score2 ?? 0;
  let winnerTeam: 1 | 2;

  if (sets.length > 0) {
    winnerTeam = setWins.a > setWins.b ? 1 : 2;
    if (score1 === null || score2 === null) {
      effectiveScore1 = setWins.a;
      effectiveScore2 = setWins.b;
    }
  } else if (score1 !== null && score2 !== null) {
    winnerTeam = score1 > score2 ? 1 : 2;
  } else {
    winnerTeam = ranked ? selectedWinner : 1;
  }

  const setsJson = serializeMatchSets(sets);

  let courtNo: number | null = data.courtNo ?? null;
  if (data.sessionId) {
    const session = db.prepare("SELECT id, court_count FROM play_sessions WHERE id = ?").get(data.sessionId) as
      | { id: number; court_count: number }
      | undefined;
    if (!session) return { error: "Sesi tidak ditemukan" };
    if (courtNo && (courtNo < 1 || courtNo > session.court_count)) {
      return { error: `Lapangan harus antara 1 dan ${session.court_count}` };
    }
  } else {
    courtNo = null;
  }

  const team1 = [data.team1p1, data.team1p2].filter((id): id is number => Boolean(id));
  const team2 = [data.team2p1, data.team2p2].filter((id): id is number => Boolean(id));

  if (data.format === "singles" && (team1.length !== 1 || team2.length !== 1)) {
    return { error: "Match singles harus punya 1 pemain per tim" };
  }
  if (data.format === "doubles" && (team1.length !== 2 || team2.length !== 2)) {
    return { error: "Match doubles harus punya 2 pemain per tim" };
  }

  const allIds = [...team1, ...team2];
  if (new Set(allIds).size !== allIds.length) {
    return { error: "Pemain tidak boleh muncul lebih dari sekali" };
  }

  const placeholders = allIds.map(() => "?").join(",");
  const players = db
    .prepare(`SELECT id, name, mmr FROM users WHERE id IN (${placeholders}) AND status = 'approved'`)
    .all(...allIds) as unknown as { id: number; name: string; mmr: number }[];

  if (players.length !== allIds.length) {
    return { error: "Ada pemain yang tidak ditemukan atau belum di-approve" };
  }

  const byId = new Map(players.map((player) => [player.id, player]));
  const mmrResults = ranked
    ? calculateMmr(
        team1.map((id) => ({ userId: id, rating: byId.get(id)!.mmr })),
        team2.map((id) => ({ userId: id, rating: byId.get(id)!.mmr })),
        winnerTeam,
        data.format,
      )
    : [];

  const matchId = transaction(() => {
    const result = db
      .prepare(
        `INSERT INTO matches (session_id, tournament_id, format, court_no, ranked, sets, team1_score, team2_score, winner_team, note, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        data.sessionId || null,
        data.tournamentId || null,
        data.format,
        courtNo,
        ranked ? 1 : 0,
        setsJson,
        effectiveScore1,
        effectiveScore2,
        winnerTeam,
        data.note ?? "",
        admin.id,
      );
    const id = Number(result.lastInsertRowid);

    if (ranked) {
      for (const row of mmrResults) {
        const team = team1.includes(row.userId) ? 1 : 2;
        const points = team === winnerTeam ? 25 : 5;
        db.prepare("UPDATE users SET mmr = ? WHERE id = ?").run(row.after, row.userId);
        db.prepare(
          `INSERT INTO match_players (match_id, user_id, team, mmr_before, mmr_after, delta, points_awarded)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ).run(id, row.userId, team, row.before, row.after, row.delta, points);
        awardPoints(row.userId, points, team === winnerTeam ? "win" : "loss", "Hasil match", {
          matchId: id,
          sessionId: data.sessionId || null,
          createdBy: admin.id,
        });
      }
    } else {
      for (const userId of allIds) {
        const team = team1.includes(userId) ? 1 : 2;
        const mmr = byId.get(userId)!.mmr;
        db.prepare(
          `INSERT INTO match_players (match_id, user_id, team, mmr_before, mmr_after, delta, points_awarded)
           VALUES (?, ?, ?, ?, ?, 0, 0)`,
        ).run(id, userId, team, mmr, mmr);
      }
    }
    return id;
  });

  if (data.sessionId) {
    revalidatePath(`/admin/sessions/${data.sessionId}`);
    revalidatePath(`/sessions/${data.sessionId}`);
  }
  if (data.tournamentId) {
    revalidatePath(`/admin/tournaments/${data.tournamentId}`);
    revalidatePath(`/tournaments/${data.tournamentId}`);
  }
  revalidatePath("/leaderboard");
  revalidatePath("/");
  revalidatePath("/admin");

  if (!ranked) {
    return {
      success: `Match casual #${matchId} tercatat${courtNo ? ` di lapangan ${courtNo}` : ""}. Tanpa MMR & poin.`,
    };
  }

  const deltas = mmrResults
    .map((row) => `${byId.get(row.userId)?.name.split(" ")[0]} ${row.delta >= 0 ? "+" : ""}${row.delta}`)
    .join(", ");
  return { success: `Match #${matchId} tercatat. MMR: ${deltas}.` };
}

/* ------------------------------- rewards --------------------------------- */

const rewardSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(80),
  description: z.string().trim().max(200).optional(),
  kind: z.enum(["frame", "title", "pet", "background"]),
  payload: z.string().trim().min(1, "Preview item wajib diisi").max(60),
  rarity: z.enum(["common", "uncommon", "rare", "epic", "legendary"]),
  costPoints: z.coerce.number().int().min(10, "Minimal 10 poin").max(100000),
});

export async function createRewardAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = rewardSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    kind: formData.get("kind"),
    payload: formData.get("payload"),
    rarity: formData.get("rarity"),
    costPoints: formData.get("costPoints"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data item tidak valid" };
  }

  const data = parsed.data;
  if (data.kind === "frame" && !FRAME_KEYS.includes(data.payload)) {
    return { error: "Pilih frame yang valid" };
  }
  if (data.kind === "title" && (data.payload.length < 2 || data.payload.length > 24)) {
    return { error: "Title harus 2–24 karakter" };
  }
  if (data.kind === "pet" && !isPetKey(data.payload)) {
    return { error: "Pilih pet animasi yang valid" };
  }
  if (data.kind === "background" && !isBannerTheme(data.payload)) {
    return { error: "Pilih tema background yang valid" };
  }

  const result = db
    .prepare(
      "INSERT INTO rewards (name, description, kind, payload, rarity, cost_points) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(
      getDefaultRewardName(data.kind, data.payload) ?? data.name,
      data.description ?? "",
      data.kind,
      data.payload,
      data.rarity,
      data.costPoints,
    );

  // Admin otomatis memiliki setiap cosmetic yang dibuat.
  db.prepare("INSERT OR IGNORE INTO user_items (user_id, reward_id, equipped) VALUES (?, ?, 0)").run(
    admin.id,
    Number(result.lastInsertRowid),
  );

  revalidatePath("/admin/rewards");
  revalidatePath("/rewards");
  redirect("/admin/rewards?ok=Item+kosmetik+berhasil+ditambahkan");
}

export async function toggleRewardAction(formData: FormData) {
  await requireAdmin();
  const rewardId = Number(formData.get("rewardId"));
  db.prepare("UPDATE rewards SET active = CASE active WHEN 1 THEN 0 ELSE 1 END WHERE id = ?").run(rewardId);
  revalidatePath("/admin/rewards");
  revalidatePath("/rewards");
  redirect("/admin/rewards?ok=Status+item+diperbarui");
}

const updateRewardSchema = z.object({
  rewardId: z.coerce.number().int().positive(),
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(60),
  costPoints: z.coerce.number().int().min(0, "Harga tidak boleh negatif").max(100000),
});

export async function updateRewardAction(formData: FormData) {
  await requireAdmin();
  const parsed = updateRewardSchema.safeParse({
    rewardId: formData.get("rewardId"),
    name: formData.get("name"),
    costPoints: formData.get("costPoints"),
  });

  if (!parsed.success) {
    redirect(`/admin/rewards?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Data item tidak valid")}`);
  }

  const reward = db
    .prepare("SELECT id, kind, payload, name FROM rewards WHERE id = ?")
    .get(parsed.data.rewardId) as
    | { id: number; kind: CosmeticKind; payload: string; name: string }
    | undefined;
  if (!reward) redirect("/admin/rewards?error=Item+tidak+ditemukan");

  const defaultName = getDefaultRewardName(reward.kind, reward.payload);
  const name = defaultName ?? parsed.data.name;

  db.prepare("UPDATE rewards SET name = ?, cost_points = ? WHERE id = ?").run(
    name,
    parsed.data.costPoints,
    reward.id,
  );

  revalidatePath("/admin/rewards");
  revalidatePath("/rewards");
  redirect("/admin/rewards?ok=Item+berhasil+diperbarui");
}

/* ------------------------------ tournaments ------------------------------ */

const tournamentSchema = z
  .object({
    name: z.string().trim().min(3, "Nama minimal 3 karakter").max(100),
    description: z.string().trim().max(500).optional(),
    type: z.enum(["monthly", "annual", "special"]),
    format: z.enum(["singles", "doubles", "mixed", "team"]),
    teamSize: z.coerce.number().int().min(1, "Team size minimal 1").max(20, "Team size maksimal 20"),
    teamFormat: z.string().max(5000).optional(),
    bestOf: z.coerce.number().int().refine((value) => [1, 3, 5].includes(value), "Best of harus 1, 3, atau 5"),
    pointsToWin: z.coerce.number().int().min(5).max(30),
    templateId: z.coerce.number().int().optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal mulai tidak valid"),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal selesai tidak valid"),
    venue: z.string().trim().max(100).optional(),
    maxParticipants: z.coerce.number().int().min(4, "Minimal 4 peserta").max(128),
    entryPoints: z.coerce.number().int().min(0).max(10000),
  })
  .refine((data) => data.endDate >= data.startDate, {
    path: ["endDate"],
    message: "Tanggal selesai harus setelah tanggal mulai",
  });

export async function createTournamentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = tournamentSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    type: formData.get("type"),
    format: formData.get("format"),
    teamSize: formData.get("teamSize"),
    teamFormat: formData.get("teamFormat") || undefined,
    bestOf: formData.get("bestOf"),
    pointsToWin: formData.get("pointsToWin"),
    templateId: formData.get("templateId") || undefined,
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    venue: formData.get("venue"),
    maxParticipants: formData.get("maxParticipants"),
    entryPoints: formData.get("entryPoints"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data turnamen tidak valid" };
  }

  const data = parsed.data;
  const slots = data.format === "team" ? parseTeamFormat(data.teamFormat) : [];
  const quota = teamFormatQuota(slots);
  const teamSize = slots.length > 0 ? quota.total : data.teamSize;
  const teamFormat = slots.length > 0 ? serializeTeamFormat(slots) : "[]";

  db.prepare(
    `INSERT INTO tournaments (name, description, type, template_id, format, team_size, team_format, best_of, points_to_win, start_date, end_date, venue, status, max_participants, entry_points, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'registration', ?, ?, ?)`,
  ).run(
    data.name,
    data.description ?? "",
    data.type,
    data.templateId ?? null,
    data.format,
    teamSize,
    teamFormat,
    data.bestOf,
    data.pointsToWin,
    data.startDate,
    data.endDate,
    data.venue ?? "",
    data.maxParticipants,
    data.entryPoints,
    admin.id,
  );

  revalidatePath("/tournaments");
  revalidatePath("/admin/tournaments");
  revalidatePath("/");
  redirect("/admin/tournaments?ok=Turnamen+berhasil+dibuat");
}

const templateSchema = z.object({
  name: z.string().trim().min(3, "Nama template minimal 3 karakter").max(100),
  description: z.string().trim().max(300).optional(),
  format: z.enum(["singles", "doubles", "mixed", "team"]),
  teamSize: z.coerce.number().int().min(1).max(20),
  teamFormat: z.string().max(5000).optional(),
  bestOf: z.coerce.number().int().refine((value) => [1, 3, 5].includes(value), "Best of harus 1, 3, atau 5"),
  pointsToWin: z.coerce.number().int().min(5).max(30),
  maxParticipants: z.coerce.number().int().min(4).max(128),
});

export async function createTournamentTemplateAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = templateSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    format: formData.get("format"),
    teamSize: formData.get("teamSize"),
    teamFormat: formData.get("teamFormat") || undefined,
    bestOf: formData.get("bestOf"),
    pointsToWin: formData.get("pointsToWin"),
    maxParticipants: formData.get("maxParticipants"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data template tidak valid" };
  }

  const data = parsed.data;
  const slots = data.format === "team" ? parseTeamFormat(data.teamFormat) : [];
  const quota = teamFormatQuota(slots);
  const teamSize = slots.length > 0 ? quota.total : data.teamSize;
  const teamFormat = slots.length > 0 ? serializeTeamFormat(slots) : "[]";

  db.prepare(
    `INSERT INTO tournament_templates (name, description, format, team_size, team_format, best_of, points_to_win, max_participants, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    data.name,
    data.description ?? "",
    data.format,
    teamSize,
    teamFormat,
    data.bestOf,
    data.pointsToWin,
    data.maxParticipants,
    admin.id,
  );

  revalidatePath("/admin/tournaments");
  revalidatePath("/admin/tournaments/templates");
  redirect("/admin/tournaments/templates?ok=Template+turnamen+berhasil+dibuat");
}

export async function toggleTournamentTemplateAction(formData: FormData) {
  await requireAdmin();
  const templateId = Number(formData.get("templateId"));
  db.prepare("UPDATE tournament_templates SET active = CASE active WHEN 1 THEN 0 ELSE 1 END WHERE id = ?").run(
    templateId,
  );
  revalidatePath("/admin/tournaments");
  revalidatePath("/admin/tournaments/templates");
  redirect("/admin/tournaments/templates?ok=Status+template+diperbarui");
}

export async function createTournamentTeamAction(formData: FormData) {
  await requireAdmin();
  const tournamentId = Number(formData.get("tournamentId"));
  const name = String(formData.get("name") ?? "").trim().slice(0, 60);
  const seedRaw = Number(formData.get("seed"));
  const seed = Number.isFinite(seedRaw) && seedRaw > 0 ? seedRaw : null;

  if (name.length < 2) redirect(`/admin/tournaments/${tournamentId}?error=Nama+tim+minimal+2+karakter`);

  const tournament = db.prepare("SELECT format, max_participants FROM tournaments WHERE id = ?").get(tournamentId) as
    | { format: string; max_participants: number }
    | undefined;
  if (!tournament || tournament.format !== "team") {
    redirect(`/admin/tournaments/${tournamentId}?error=Turnamen+ini+bukan+format+team`);
  }

  const teamCount = db
    .prepare("SELECT COUNT(*) AS count FROM tournament_teams WHERE tournament_id = ?")
    .get(tournamentId) as { count: number };
  if (teamCount.count >= tournament.max_participants) {
    redirect(`/admin/tournaments/${tournamentId}?error=Slot+tim+sudah+penuh`);
  }

  db.prepare("INSERT INTO tournament_teams (tournament_id, name, seed) VALUES (?, ?, ?)").run(
    tournamentId,
    name,
    seed,
  );

  revalidatePath(`/admin/tournaments/${tournamentId}`);
  revalidatePath(`/tournaments/${tournamentId}`);
  redirect(`/admin/tournaments/${tournamentId}?ok=Tim+berhasil+dibuat`);
}

export async function addTournamentTeamMemberAction(formData: FormData) {
  await requireAdmin();
  const tournamentId = Number(formData.get("tournamentId"));
  const teamId = Number(formData.get("teamId"));
  const userId = Number(formData.get("userId"));

  const team = db
    .prepare(
      `SELECT t.id, tr.team_size AS size, (SELECT COUNT(*) FROM tournament_team_members m WHERE m.team_id = t.id) AS members
       FROM tournament_teams t
       JOIN tournaments tr ON tr.id = t.tournament_id
       WHERE t.id = ? AND t.tournament_id = ?`,
    )
    .get(teamId, tournamentId) as { id: number; size: number; members: number } | undefined;
  const user = db.prepare("SELECT id FROM users WHERE id = ? AND status = 'approved'").get(userId);
  if (!team || !user) redirect(`/admin/tournaments/${tournamentId}?error=Tim+atau+anggota+tidak+valid`);
  if (team.members >= team.size) {
    redirect(`/admin/tournaments/${tournamentId}?error=Tim+sudah+penuh`);
  }

  const existing = db
    .prepare(
      `SELECT tm.id FROM tournament_team_members tm
       JOIN tournament_teams t ON t.id = tm.team_id
       WHERE t.tournament_id = ? AND tm.user_id = ? LIMIT 1`,
    )
    .get(tournamentId, userId);
  if (existing) redirect(`/admin/tournaments/${tournamentId}?error=Anggota+sudah+ada+di+tim+lain`);

  db.prepare("INSERT OR IGNORE INTO tournament_team_members (team_id, user_id) VALUES (?, ?)").run(teamId, userId);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  revalidatePath(`/tournaments/${tournamentId}`);
  redirect(`/admin/tournaments/${tournamentId}?ok=Anggota+ditambahkan+ke+tim`);
}

export async function removeTournamentTeamMemberAction(formData: FormData) {
  await requireAdmin();
  const tournamentId = Number(formData.get("tournamentId"));
  const memberId = Number(formData.get("memberId"));
  db.prepare("DELETE FROM tournament_team_members WHERE id = ?").run(memberId);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  revalidatePath(`/tournaments/${tournamentId}`);
  redirect(`/admin/tournaments/${tournamentId}?ok=Anggota+dihapus+dari+tim`);
}

export async function deleteTournamentTeamAction(formData: FormData) {
  await requireAdmin();
  const tournamentId = Number(formData.get("tournamentId"));
  const teamId = Number(formData.get("teamId"));
  db.prepare("DELETE FROM tournament_teams WHERE id = ? AND tournament_id = ?").run(teamId, tournamentId);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  revalidatePath(`/tournaments/${tournamentId}`);
  redirect(`/admin/tournaments/${tournamentId}?ok=Tim+dihapus`);
}

export async function recordTeamMatchAction(formData: FormData) {
  const admin = await requireAdmin();
  const tournamentId = Number(formData.get("tournamentId"));
  const team1Id = Number(formData.get("team1Id"));
  const team2Id = Number(formData.get("team2Id"));
  const score1 = Number(formData.get("score1"));
  const score2 = Number(formData.get("score2"));
  const note = String(formData.get("note") ?? "").trim().slice(0, 200);

  if (!Number.isInteger(score1) || !Number.isInteger(score2) || score1 < 0 || score2 < 0 || score1 === score2) {
    redirect(`/admin/tournaments/${tournamentId}?error=Skor+tidak+valid`);
  }
  if (team1Id === team2Id) redirect(`/admin/tournaments/${tournamentId}?error=Pilih+dua+tim+berbeda`);

  const teams = db
    .prepare("SELECT id FROM tournament_teams WHERE tournament_id = ? AND id IN (?, ?)")
    .all(tournamentId, team1Id, team2Id) as unknown as { id: number }[];
  if (teams.length !== 2) redirect(`/admin/tournaments/${tournamentId}?error=Tim+tidak+valid`);

  const winnerTeamId = score1 > score2 ? team1Id : team2Id;
  db.prepare(
    `INSERT INTO tournament_team_matches (tournament_id, team1_id, team2_id, score1, score2, winner_team_id, note, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(tournamentId, team1Id, team2Id, score1, score2, winnerTeamId, note, admin.id);

  revalidatePath(`/admin/tournaments/${tournamentId}`);
  revalidatePath(`/tournaments/${tournamentId}`);
  redirect(`/admin/tournaments/${tournamentId}?ok=Hasil+team+match+disimpan`);
}

export async function saveRandomizedTeamsAction(formData: FormData) {
  await requireAdmin();
  const tournamentId = Number(formData.get("tournamentId"));
  const raw = String(formData.get("assignments") ?? "");
  const slots = parseTeamFormat(String(formData.get("teamFormat") ?? ""));
  const quota = teamFormatQuota(slots);
  const base = `/admin/tournaments/${tournamentId}`;

  const tournament = db
    .prepare("SELECT id, format, max_participants FROM tournaments WHERE id = ?")
    .get(tournamentId) as { id: number; format: string; max_participants: number } | undefined;
  if (!tournament || tournament.format !== "team") {
    redirect(`${base}?error=${encodeURIComponent("Turnamen ini bukan format team")}`);
  }
  if (slots.length === 0 || quota.total < 2) {
    redirect(`${base}?error=${encodeURIComponent("Susunan match minimal 1 partai dan 2 pemain")}`);
  }

  const matchCount = db
    .prepare("SELECT COUNT(*) AS count FROM tournament_team_matches WHERE tournament_id = ?")
    .get(tournamentId) as { count: number };
  if (matchCount.count > 0 && formData.get("confirmReset") !== "on") {
    redirect(
      `${base}?error=${encodeURIComponent("Sudah ada hasil team match. Centang konfirmasi reset untuk mengganti tim.")}`,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    redirect(`${base}?error=${encodeURIComponent("Data pembagian tim tidak valid")}`);
  }
  if (!Array.isArray(parsed) || parsed.length < 2) {
    redirect(`${base}?error=${encodeURIComponent("Minimal 2 tim harus dibuat")}`);
  }
  if (parsed.length > tournament.max_participants) {
    redirect(`${base}?error=${encodeURIComponent("Jumlah tim melebihi slot turnamen")}`);
  }

  const assignments: Array<{ name: string; userIds: number[] }> = [];
  const allIds = new Set<number>();
  const seenNames = new Set<string>();

  for (const [index, value] of parsed.entries()) {
    const item = value as { name?: unknown; userIds?: unknown } | null;
    if (!item || typeof item !== "object") {
      redirect(`${base}?error=${encodeURIComponent("Data tim tidak valid")}`);
    }
    const name = String(item.name ?? "").trim().slice(0, 60) || `Tim ${index + 1}`;
    if (seenNames.has(name.toLowerCase())) {
      redirect(`${base}?error=${encodeURIComponent("Nama tim tidak boleh sama")}`);
    }
    seenNames.add(name.toLowerCase());

    if (!Array.isArray(item.userIds) || item.userIds.length !== quota.total) {
      redirect(
        `${base}?error=${encodeURIComponent(`Setiap tim harus berisi ${quota.total} pemain sesuai format`)}`,
      );
    }
    const userIds = item.userIds.map((id) => Number(id));
    if (userIds.some((id) => !Number.isInteger(id) || id <= 0)) {
      redirect(`${base}?error=${encodeURIComponent("Ada anggota tim yang tidak valid")}`);
    }
    if (new Set(userIds).size !== userIds.length) {
      redirect(`${base}?error=${encodeURIComponent("Anggota tidak boleh dobel dalam satu tim")}`);
    }
    for (const userId of userIds) {
      if (allIds.has(userId)) {
        redirect(`${base}?error=${encodeURIComponent("Anggota tidak boleh masuk lebih dari satu tim")}`);
      }
      allIds.add(userId);
    }
    assignments.push({ name, userIds });
  }

  const placeholders = [...allIds].map(() => "?").join(",");
  const users = db
    .prepare(`SELECT id, gender FROM users WHERE id IN (${placeholders}) AND status = 'approved'`)
    .all(...allIds) as unknown as { id: number; gender: string }[];
  if (users.length !== allIds.size) {
    redirect(`${base}?error=${encodeURIComponent("Ada anggota yang tidak ditemukan atau belum di-approve")}`);
  }

  const byId = new Map(users.map((user) => [user.id, user]));
  for (const assignment of assignments) {
    let male = 0;
    let female = 0;
    for (const userId of assignment.userIds) {
      const gender = byId.get(userId)?.gender;
      if (gender === "male") male += 1;
      if (gender === "female") female += 1;
    }
    if (male !== quota.male || female !== quota.female) {
      redirect(
        `${base}?error=${encodeURIComponent("Komposisi putra/putri tidak sesuai format. Atur gender anggota terlebih dahulu.")}`,
      );
    }
  }

  transaction(() => {
    db.prepare("DELETE FROM tournament_teams WHERE tournament_id = ?").run(tournamentId);
    db.prepare("UPDATE tournaments SET team_format = ?, team_size = ? WHERE id = ?").run(
      serializeTeamFormat(slots),
      quota.total,
      tournamentId,
    );
    assignments.forEach((assignment, index) => {
      const result = db
        .prepare("INSERT INTO tournament_teams (tournament_id, name, seed) VALUES (?, ?, ?)")
        .run(tournamentId, assignment.name, index + 1);
      const teamId = Number(result.lastInsertRowid);
      for (const userId of assignment.userIds) {
        db.prepare("INSERT INTO tournament_team_members (team_id, user_id) VALUES (?, ?)").run(teamId, userId);
      }
    });
  });

  revalidatePath("/tournaments");
  revalidatePath(`/tournaments/${tournamentId}`);
  revalidatePath("/admin/tournaments");
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  redirect(`${base}?ok=${encodeURIComponent("Pembagian tim berhasil disimpan")}`);
}

export async function setTournamentStatusAction(formData: FormData) {
  await requireAdmin();
  const tournamentId = Number(formData.get("tournamentId"));
  const status = String(formData.get("status"));
  if (!["draft", "registration", "ongoing", "completed", "cancelled"].includes(status)) {
    redirect(`/admin/tournaments/${tournamentId}?error=Status+tidak+valid`);
  }
  db.prepare("UPDATE tournaments SET status = ? WHERE id = ?").run(status, tournamentId);
  revalidatePath("/tournaments");
  revalidatePath(`/tournaments/${tournamentId}`);
  revalidatePath("/admin/tournaments");
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  revalidatePath("/");
  redirect(`/admin/tournaments/${tournamentId}?ok=Status+turnamen+diperbarui`);
}

export async function addTournamentParticipantAction(formData: FormData) {
  await requireAdmin();
  const tournamentId = Number(formData.get("tournamentId"));
  const userId = Number(formData.get("userId"));

  const tournament = db.prepare("SELECT max_participants FROM tournaments WHERE id = ?").get(tournamentId) as
    | { max_participants: number }
    | undefined;
  if (!tournament) redirect("/admin/tournaments?error=Turnamen+tidak+ditemukan");

  const count = db
    .prepare("SELECT COUNT(*) AS count FROM tournament_participants WHERE tournament_id = ?")
    .get(tournamentId) as { count: number };
  if (count.count >= tournament.max_participants) {
    redirect(`/admin/tournaments/${tournamentId}?error=Slot+peserta+penuh`);
  }

  const user = db.prepare("SELECT id FROM users WHERE id = ? AND status = 'approved'").get(userId);
  if (!user) redirect(`/admin/tournaments/${tournamentId}?error=Anggota+tidak+valid`);

  db.prepare(
    "INSERT OR IGNORE INTO tournament_participants (tournament_id, user_id) VALUES (?, ?)",
  ).run(tournamentId, userId);

  revalidatePath(`/admin/tournaments/${tournamentId}`);
  revalidatePath(`/tournaments/${tournamentId}`);
  redirect(`/admin/tournaments/${tournamentId}?ok=Peserta+ditambahkan`);
}

export async function removeTournamentParticipantAction(formData: FormData) {
  await requireAdmin();
  const tournamentId = Number(formData.get("tournamentId"));
  const userId = Number(formData.get("userId"));
  db.prepare("DELETE FROM tournament_participants WHERE tournament_id = ? AND user_id = ?").run(
    tournamentId,
    userId,
  );
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  revalidatePath(`/tournaments/${tournamentId}`);
  redirect(`/admin/tournaments/${tournamentId}?ok=Peserta+dihapus`);
}

export async function setChampionNoteAction(formData: FormData) {
  await requireAdmin();
  const tournamentId = Number(formData.get("tournamentId"));
  const note = String(formData.get("championNote") ?? "").trim().slice(0, 200);
  db.prepare("UPDATE tournaments SET champion_note = ? WHERE id = ?").run(note, tournamentId);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
  revalidatePath(`/tournaments/${tournamentId}`);
  redirect(`/admin/tournaments/${tournamentId}?ok=Catatan+juara+disimpan`);
}
