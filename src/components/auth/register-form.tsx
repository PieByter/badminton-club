"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight, CheckCircle2, LockKeyhole, Mail, UserRound } from "lucide-react";
import { registerAction, type AuthState } from "@/lib/actions/auth";
import { Alert } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export function RegisterForm() {
  const [state, formAction] = useActionState<AuthState, FormData>(registerAction, null);

  if (state?.success) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="size-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Pendaftaran terkirim</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">{state.success}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/20 p-4 text-left text-xs text-zinc-500">
          <p className="mb-2 font-bold uppercase tracking-wider text-zinc-400">Apa selanjutnya?</p>
          <ol className="space-y-1.5">
            <li>1. Admin klub akan meninjau data kamu.</li>
            <li>2. Setelah di-approve, kamu bisa masuk dan ikut sesi main.</li>
            <li>3. Lengkapi caption profil dan mulai kumpulkan poin.</li>
          </ol>
        </div>
        <Link href="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-neon hover:underline">
          Ke halaman masuk <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className="label">
          Nama lengkap
        </label>
        <div className="relative">
          <UserRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            minLength={3}
            placeholder="Nama kamu"
            className="field pl-10"
          />
        </div>
      </div>

      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="kamu@email.com"
            className="field pl-10"
          />
        </div>
      </div>

      <div>
        <label htmlFor="gender" className="label">
          Jenis kelamin
        </label>
        <select id="gender" name="gender" required defaultValue="" className="field">
          <option value="" disabled>
            Pilih jenis kelamin
          </option>
          <option value="male">Pria</option>
          <option value="female">Wanita</option>
        </select>
        <p className="mt-1.5 text-[11px] text-zinc-600">
          Dipakai untuk pembagian tim dan format ganda campuran.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="Min. 8 karakter"
              className="field pl-10"
            />
          </div>
        </div>
        <div>
          <label htmlFor="confirm" className="label">
            Konfirmasi
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
            <input
              id="confirm"
              name="confirm"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="Ulangi password"
              className="field pl-10"
            />
          </div>
        </div>
      </div>

      {state?.error && <Alert tone="error">{state.error}</Alert>}

      <SubmitButton className="w-full" pendingText="Mendaftar...">
        Kirim pendaftaran <ArrowRight className="size-4" />
      </SubmitButton>

      <p className="text-center text-sm text-zinc-500">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-neon hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}
