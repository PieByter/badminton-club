import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarRange, Crown, Sparkles, Trophy, Users } from "lucide-react";
import { TournamentCard } from "@/components/tournament-card";
import { buttonStyles, EmptyState, PageHeader } from "@/components/ui";
import { getTournaments } from "@/lib/queries";
import { cn, formatDateRange } from "@/lib/utils";

export const metadata: Metadata = { title: "Turnamen" };

const TYPES = [
  { key: "all", label: "Semua" },
  { key: "monthly", label: "Bulanan" },
  { key: "annual", label: "Tahunan" },
  { key: "special", label: "Spesial" },
];

export default async function TournamentsPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const all = getTournaments();
  const activeType = TYPES.some((item) => item.key === type) ? type : "all";
  const list = activeType === "all" ? all : all.filter((tournament) => tournament.type === activeType);
  const featured = all.find(
    (tournament) =>
      tournament.type === "annual" && (tournament.status === "registration" || tournament.status === "ongoing"),
  );
  const showFeatured = featured && (activeType === "all" || activeType === "annual");

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Tournament hub"
        title="Turnamen"
        description="Ajang bulanan, tahunan, dan event spesial. Daftar, bertanding, dan rebut gelar juara Smash Club."
        action={
          <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <Trophy className="size-5 text-neon" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Total turnamen</p>
              <p className="display text-2xl leading-none text-white">{all.length}</p>
            </div>
          </div>
        }
      />

      {showFeatured && (
        <section className="relative overflow-hidden rounded-[2rem] border border-amber-400/25 bg-gradient-to-br from-amber-400/[0.08] via-panel to-panel p-6 sm:p-9">
          <div className="court-lines pointer-events-none absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full bg-amber-400/10 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
                <Crown className="size-3" /> Annual championship
              </p>
              <h2 className="display mt-4 max-w-2xl text-4xl leading-[0.95] text-white sm:text-6xl">
                {featured.name}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
                {featured.description || "Turnamen puncak tahun ini. Format doubles, sistem gugur, hadiah gear premium."}
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarRange className="size-3.5 text-amber-300" />
                  {formatDateRange(featured.start_date, featured.end_date)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-3.5 text-amber-300" /> {featured.participant_count}/
                  {featured.max_participants} peserta
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-amber-300" /> {featured.status === "registration" ? "Pendaftaran dibuka" : "Sedang berlangsung"}
                </span>
              </div>
            </div>
            <Link href={`/tournaments/${featured.id}`} className={cn(buttonStyles.primary, "shrink-0 px-6 py-3")}>
              Lihat turnamen <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-full border border-white/10 bg-white/[0.03] p-1">
          {TYPES.map((item) => {
            const count = item.key === "all" ? all.length : all.filter((t) => t.type === item.key).length;
            return (
              <Link
                key={item.key}
                href={item.key === "all" ? "/tournaments" : `/tournaments?type=${item.key}`}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-semibold transition",
                  activeType === item.key ? "bg-neon text-[#07110a]" : "text-zinc-400 hover:text-white",
                )}
              >
                {item.label}
                <span className="ml-1.5 text-[10px] opacity-60">{count}</span>
              </Link>
            );
          })}
        </div>
        <p className="text-xs text-zinc-500">
          {activeType === "annual"
            ? "Event terbesar tahun ini — biasanya hadiah utama gear premium."
            : activeType === "monthly"
              ? "Turnamen rutin tiap bulan untuk mengasah performa."
              : "Semua ajang kompetitif komunitas."}
        </p>
      </div>

      {list.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((tournament) => (
            <TournamentCard key={tournament.id} tournament={tournament} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Trophy className="size-5" />}
          title="Belum ada turnamen"
          description="Admin belum membuat turnamen di kategori ini. Cek lagi nanti."
        />
      )}
    </div>
  );
}
