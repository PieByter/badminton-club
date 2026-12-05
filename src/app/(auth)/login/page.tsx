import type { Metadata } from "next";
import { ShieldCheck, Sparkles, Trophy, Users } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Masuk" };

const HIGHLIGHTS = [
  { icon: Users, text: "Booking sesi main & lihat siapa aja yang ikut" },
  { icon: Trophy, text: "Ranking MMR, level A–D, dan statistik performa" },
  { icon: Sparkles, text: "Kumpulkan poin, tukar dengan frame, title, dan pet" },
];

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;

  return (
    <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/10 bg-panel/60 backdrop-blur-xl md:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-white/10 bg-gradient-to-br from-[#0c1a11] to-[#07110a] p-8 md:flex md:flex-col md:justify-between lg:p-10">
        <div className="court-lines pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-16 top-1/4 size-56 rounded-full bg-neon/10 blur-3xl" />
        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-neon/20 bg-neon/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-neon">
            <span className="size-1.5 rounded-full bg-neon" /> Member access
          </p>
          <h1 className="display mt-6 text-6xl leading-[0.9] text-white">
            COURT IS
            <br />
            CALLING.
          </h1>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-400">
            Masuk ke markas Smash Club. Atur jadwal main, pantau ranking, dan kumpulkan poin untuk item profil keren.
          </p>
        </div>

        <div className="relative space-y-3">
          {HIGHLIGHTS.map((item) => (
            <div key={item.text} className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-neon/10 text-neon">
                <item.icon className="size-4" />
              </span>
              <p className="text-xs font-semibold leading-relaxed text-zinc-300">{item.text}</p>
            </div>
          ))}
          <p className="flex items-center gap-1.5 pt-2 text-[10px] text-zinc-600">
            <ShieldCheck className="size-3.5" /> Akses khusus anggota yang sudah di-approve admin.
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-10">
        <div className="mb-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-neon">Welcome back</p>
          <h2 className="display mt-2 text-4xl leading-none text-white">Masuk ke arena</h2>
          <p className="mt-2 text-sm text-zinc-500">Gunakan email dan password yang terdaftar.</p>
        </div>
        <LoginForm next={next} />
      </div>
    </div>
  );
}
