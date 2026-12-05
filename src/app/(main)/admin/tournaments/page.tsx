import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Settings2, Trophy } from "lucide-react";
import { CreateTournamentForm } from "@/components/admin/forms";
import { Alert, buttonStyles, EmptyState, PageHeader } from "@/components/ui";
import { getTournamentTemplates, getTournaments } from "@/lib/queries";
import { TOURNAMENT_STATUS_LABELS, TOURNAMENT_TYPE_LABELS } from "@/lib/tiers";
import { cn, formatDateRange } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelola Turnamen" };

const STATUS_STYLES: Record<string, string> = {
  registration: "bg-neon/15 text-neon",
  ongoing: "bg-amber-500/15 text-amber-300",
  completed: "bg-white/5 text-zinc-400",
  draft: "bg-sky-500/15 text-sky-300",
  cancelled: "bg-rose-500/15 text-rose-300",
};

export default async function AdminTournamentsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const tournaments = getTournaments();
  const templates = getTournamentTemplates().map((template) => ({
    id: template.id,
    name: template.name,
    format: template.format,
    teamSize: template.team_size,
    bestOf: template.best_of,
    pointsToWin: template.points_to_win,
    teamFormat: template.team_format,
  }));

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Admin"
        title="Kelola Turnamen"
        description="Buat turnamen bulanan, tahunan, atau spesial. Atur peserta dan catat hasil pertandingan."
        action={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Total turnamen</p>
            <p className="display text-3xl leading-none text-white">{tournaments.length}</p>
          </div>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="surface h-fit p-5 lg:sticky lg:top-24">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Turnamen baru</h2>
            </div>
            <Link href="/admin/tournaments/templates" className={buttonStyles.subtle}>
              <Settings2 className="size-3.5" /> Template
            </Link>
          </div>
          <CreateTournamentForm templates={templates} />
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Semua turnamen</h2>
            <p className="text-[11px] text-zinc-500">Klik untuk kelola</p>
          </div>

          {tournaments.length > 0 ? (
            tournaments.map((tournament) => (
              <Link
                key={tournament.id}
                href={`/admin/tournaments/${tournament.id}`}
                className="surface group flex items-center gap-3 p-4 transition hover:border-neon/25"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-neon/10 text-neon">
                  <Trophy className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-bold text-white group-hover:text-neon">{tournament.name}</p>
                    <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold uppercase", STATUS_STYLES[tournament.status])}>
                      {TOURNAMENT_STATUS_LABELS[tournament.status]}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                    {TOURNAMENT_TYPE_LABELS[tournament.type]} · {formatDateRange(tournament.start_date, tournament.end_date)} ·{" "}
                    {tournament.participant_count}/{tournament.max_participants} peserta
                  </p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-zinc-600" />
              </Link>
            ))
          ) : (
            <EmptyState
              icon={<Trophy className="size-5" />}
              title="Belum ada turnamen"
              description="Buat turnamen pertama menggunakan form di samping."
            />
          )}
        </section>
      </div>
    </div>
  );
}
