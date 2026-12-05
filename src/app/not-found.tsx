import Link from "next/link";
import { ArrowLeft, CalendarDays, Home } from "lucide-react";
import { Logo } from "@/components/logo";
import { buttonStyles } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div className="court-lines pointer-events-none absolute inset-0 opacity-30" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-neon/5 blur-[100px]" />

      <div className="relative">
        <Logo className="justify-center" />
        <p className="display mt-10 text-[7rem] leading-none text-white sm:text-[10rem]">
          4<span className="text-neon">0</span>4
        </p>
        <h1 className="display mt-2 text-4xl text-white">SHUTTLE OUT OF BOUNDS</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">
          Halaman yang kamu cari tidak ada, sudah dipindah, atau sesinya sudah selesai.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonStyles.primary}>
            <Home className="size-4" /> Kembali ke beranda
          </Link>
          <Link href="/sessions" className={buttonStyles.dark}>
            <CalendarDays className="size-4" /> Lihat jadwal main
          </Link>
        </div>
        <Link href="/" className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-neon">
          <ArrowLeft className="size-3.5" /> Smash Club
        </Link>
      </div>
    </main>
  );
}
