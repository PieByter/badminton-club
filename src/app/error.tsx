"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Logo } from "@/components/logo";
import { buttonStyles } from "@/components/ui";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div className="court-lines pointer-events-none absolute inset-0 opacity-30" />
      <div className="relative max-w-md">
        <Logo className="justify-center" />
        <div className="mx-auto mt-10 grid size-16 place-items-center rounded-2xl border border-rose-500/20 bg-rose-500/10 text-rose-300">
          <AlertTriangle className="size-7" />
        </div>
        <h1 className="display mt-5 text-4xl text-white">ADA YANG ERROR DI LAPANGAN</h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          Terjadi kesalahan tak terduga. Coba muat ulang halaman. Kalau masih terjadi, hubungi admin klub.
        </p>
        {error.digest && <p className="mt-2 font-mono text-[10px] text-zinc-600">Kode: {error.digest}</p>}
        <button type="button" onClick={reset} className={`${buttonStyles.primary} mt-6`}>
          <RotateCcw className="size-4" /> Coba lagi
        </button>
      </div>
    </main>
  );
}
