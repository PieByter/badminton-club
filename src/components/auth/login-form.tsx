"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { loginAction, type AuthState } from "@/lib/actions/auth";
import { Alert } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState<AuthState, FormData>(loginAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />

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
        <label htmlFor="password" className="label">
          Password
        </label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
            className="field pl-10"
          />
        </div>
      </div>

      {state?.error && <Alert tone="error">{state.error}</Alert>}

      <SubmitButton className="w-full" pendingText="Masuk...">
        Masuk <ArrowRight className="size-4" />
      </SubmitButton>

      <p className="text-center text-sm text-zinc-500">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-neon hover:underline">
          Daftar anggota
        </Link>
      </p>

      <div className="rounded-xl border border-white/10 bg-black/20 p-3 text-[11px] leading-relaxed text-zinc-500">
        <p className="mb-1 font-bold uppercase tracking-wider text-zinc-400">Akun demo</p>
        <p>
          Admin: <span className="text-zinc-300">admin@smashclub.id</span> / admin123
        </p>
        <p>
          Member: <span className="text-zinc-300">budi@smashclub.id</span> / member123
        </p>
      </div>
    </form>
  );
}
