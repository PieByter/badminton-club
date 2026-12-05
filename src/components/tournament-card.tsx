import Link from "next/link";
import { ArrowUpRight, CalendarRange, MapPin, Trophy, Users } from "lucide-react";
import type { Tournament } from "@/lib/queries";
import { TOURNAMENT_FORMAT_LABELS, TOURNAMENT_STATUS_LABELS, TOURNAMENT_TYPE_LABELS } from "@/lib/tiers";
import { cn, formatDateRange } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  registration: "bg-neon/15 text-neon border-neon/30",
  ongoing: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  completed: "bg-white/5 text-zinc-400 border-white/10",
  draft: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  cancelled: "bg-rose-500/15 text-rose-300 border-rose-400/30",
};

export function TournamentCard({ tournament }: { tournament: Tournament }) {
  const full = tournament.participant_count >= tournament.max_participants;
  return (
    <Link
      href={`/tournaments/${tournament.id}`}
      className="surface group relative flex flex-col overflow-hidden p-5 transition hover:border-neon/30 hover:bg-panel-2/90"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-300">
          <Trophy className="size-3 text-neon" />
          {TOURNAMENT_TYPE_LABELS[tournament.type]}
        </span>
        <span
          className={cn(
            "rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
            STATUS_STYLES[tournament.status] ?? STATUS_STYLES.draft,
          )}
        >
          {TOURNAMENT_STATUS_LABELS[tournament.status]}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-bold leading-snug text-white transition group-hover:text-neon">
        {tournament.name}
      </h3>
      <p className="mt-2 line-clamp-2 text-sm text-zinc-400">{tournament.description || "Turnamen komunitas Smash Club."}</p>

      <div className="mt-4 space-y-1.5 text-xs text-zinc-400">
        <p className="inline-flex items-center gap-1.5">
          <CalendarRange className="size-3.5 text-zinc-500" />
          {formatDateRange(tournament.start_date, tournament.end_date)}
        </p>
        <p className="inline-flex items-center gap-1.5">
          <MapPin className="size-3.5 text-zinc-500" />
          {tournament.venue || "TBA"}
        </p>
        <p className="inline-flex items-center gap-1.5">
          <Users className="size-3.5 text-zinc-500" />
          {tournament.participant_count}/{tournament.max_participants}{" "}
          {tournament.format === "team" ? "tim" : "peserta"}
          <span className="text-zinc-600">·</span>
          {TOURNAMENT_FORMAT_LABELS[tournament.format]}
          {tournament.format === "team" && ` ${tournament.team_size}v${tournament.team_size}`}
          {full && <span className="text-amber-400">· Penuh</span>}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
          {tournament.status === "completed" ? "Lihat hasil" : "Lihat detail"}
        </span>
        <span className="grid size-8 place-items-center rounded-full bg-white/5 text-zinc-400 transition group-hover:bg-neon group-hover:text-[#07110a]">
          <ArrowUpRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}
