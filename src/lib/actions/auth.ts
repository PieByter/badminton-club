"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAuthSession, destroyAuthSession, hashPassword, verifyPassword } from "@/lib/auth";
import { db } from "@/lib/db";
import { AVATAR_COLOR_KEYS } from "@/lib/tiers";
import { isInternalPath } from "@/lib/utils";

export type AuthState = { error?: string; success?: string } | null;

const registerSchema = z
  .object({
    name: z.string().trim().min(3, "Nama minimal 3 karakter").max(60, "Nama maksimal 60 karakter"),
    email: z.string().trim().toLowerCase().email("Format email tidak valid"),
    password: z.string().min(8, "Password minimal 8 karakter").max(100, "Password terlalu panjang"),
    confirm: z.string(),
    gender: z.enum(["male", "female"], { message: "Pilih jenis kelamin" }),
  })
  .refine((data) => data.password === data.confirm, {
    path: ["confirm"],
    message: "Konfirmasi password tidak cocok",
  });

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
    gender: formData.get("gender"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const { name, email, password, gender } = parsed.data;
  const existing = db.prepare("SELECT id, status FROM users WHERE email = ?").get(email) as
    | { id: number; status: string }
    | undefined;

  if (existing) {
    if (existing.status === "pending") {
      return { error: "Email ini sudah terdaftar dan masih menunggu approval admin." };
    }
    return { error: "Email ini sudah terdaftar. Silakan masuk." };
  }

  const color = AVATAR_COLOR_KEYS[Math.floor(Math.random() * AVATAR_COLOR_KEYS.length)];
  db.prepare(
    `INSERT INTO users (name, email, password_hash, role, status, caption, avatar_color, gender)
     VALUES (?, ?, ?, 'member', 'pending', ?, ?, ?)`,
  ).run(name, email, hashPassword(password), "Anggota baru Smash Club.", color, gender);

  revalidatePath("/admin/approvals");
  return {
    success: "Pendaftaran terkirim! Akunmu akan aktif setelah di-approve admin. Cek email untuk info selanjutnya.",
  };
}

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const user = db
    .prepare("SELECT id, password_hash, status, role FROM users WHERE email = ?")
    .get(parsed.data.email) as
    | { id: number; password_hash: string; status: string; role: string }
    | undefined;

  if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
    return { error: "Email atau password salah." };
  }

  if (user.status === "pending") {
    return { error: "Akunmu masih menunggu approval admin. Sabar ya, biasanya diproses di hari yang sama." };
  }
  if (user.status === "rejected") {
    return { error: "Pendaftaran akunmu ditolak. Hubungi admin klub untuk info lebih lanjut." };
  }
  if (user.status === "suspended") {
    return { error: "Akunmu sedang disuspend. Hubungi admin klub." };
  }

  await createAuthSession(user.id);

  const next = formData.get("next");
  redirect(isInternalPath(typeof next === "string" ? next : null) ? (next as string) : "/");
}

export async function logoutAction() {
  await destroyAuthSession();
  redirect("/");
}
