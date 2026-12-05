import type { Metadata } from "next";
import { CalendarCheck2, ShieldCheck, UserCheck } from "lucide-react";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Daftar Anggota" };

const STEPS = [
  { icon: UserCheck, title: "Isi data", text: "Daftar pakai email & password." },
  { icon: ShieldCheck, title: "Review admin", text: "Akun diverifikasi manual." },
  { icon: CalendarCheck2, title: "Mulai main", text: "Join sesi & kumpulkan poin." },
];

export default function RegisterPage() {
  return (
    <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/10 bg-panel/60 backdrop-blur-xl md:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-white/10 bg-gradient-to-br from-[#0c1a11] to-[#07110a] p-8 md:flex md:flex-col md:justify-between lg:p-10">
        <div className="court-lines pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -left-10 bottom-10 size-64 rounded-full bg-court/20 blur-3xl" />

        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-neon/20 bg-neon/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-neon">
            <span className="size-1.5 rounded-full bg-neon" /> Join the club
          </p>
          <h1 className="display mt-6 text-6xl leading-[0.9] text-white">
            YOUR NEXT
            <br />
            RALLY STARTS
            <br />
            <span className="text-neon">HERE.</span>
          </h1>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-400">
            Bukan sekadar main. Ini tempat kamu naik level, dapat teman sparing, dan menang turnamen.
          </p>
        </div>

        <div className="relative space-y-2.5">
          {STEPS.map((step, index) => (
            <div key={step.title} className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-[11px] font-bold text-neon">
                {index + 1}
              </span>
              <div>
                <p className="text-xs font-bold text-white">{step.title}</p>
                <p className="text-[11px] text-zinc-500">{step.text}</p>
              </div>
            </div>
          ))}
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-[11px] leading-relaxed text-amber-200/80">
            <ShieldCheck className="size-4 shrink-0 text-amber-300" />
            Pendaftaran wajib di-approve admin sebelum bisa masuk.
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-10">
        <div className="mb-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-neon">New member</p>
          <h2 className="display mt-2 text-4xl leading-none text-white">Daftar anggota</h2>
          <p className="mt-2 text-sm text-zinc-500">Gratis. Cukup isi data di bawah, admin akan review.</p>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
}
