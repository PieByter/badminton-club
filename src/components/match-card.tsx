import { ArrowUpRight, ArrowDownRight, Swords } from "lucide-react";
import type { MatchCard as MatchCardType } from "@/lib/queries";
import { cn, formatDateShort } from "@/lib/utils";

export function MatchRow({ match, compact = false }: { match: MatchCardType; compact?: boolean }) {
  const casual = match.ranked === 0;
  const hasScore = !casual || match.team1_score !== 0 || match.team2_score !== 0;
  const team1Won = hasScore && match.winner_team === 1;
  const delta = match.my_delta;

  return (
    <div className={cn("surface-soft p-3.5", compact && "rounded-xl p-3")}>
      <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <Swords className="size-3" />
          {match.format === "singles" ? "Singles" : "Doubles"}
          {match.court_no && (
            <span className="rounded-full bg-white/5 px-1.5 py-0.5 text-[8px] text-zinc-400">
              Lap. {match.court_no}
            </span>
          )}
          {casual && (
            <span className="rounded-full bg-sky-400/10 px-1.5 py-0.5 text-[8px] text-sky-300">
              Casual
            </span>
          )}
        </span>
        <span>{formatDateShort(match.played_at.slice(0, 10))}</span>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className={cn("truncate text-right text-sm", team1Won ? "font-bold text-white" : "text-zinc-500")}>
          {match.team1_names}
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-black/40 px-2 py-1 font-mono text-sm font-bold">
          {hasScore ? (
            <>
              <span className={team1Won ? "text-neon" : "text-zinc-500"}>{match.team1_score}</span>
              <span className="text-zinc-700">:</span>
              <span className={!team1Won ? "text-neon" : "text-zinc-500"}>{match.team2_score}</span>
            </>
          ) : (
            <span className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Tanpa skor</span>
          )}
        </div>
        <div className={cn("truncate text-sm", hasScore && !team1Won ? "font-bold text-white" : "text-zinc-500")}>
          {match.team2_names}
        </div>
      </div>
      {casual ? (
        <div className="mt-2 flex items-center justify-end gap-2 text-[10px] font-semibold text-sky-300">
          <span>Tanpa MMR</span>
          {hasScore && <span className="text-zinc-600">· skor hanya catatan</span>}
        </div>
      ) : (
        (delta !== undefined || match.my_points !== undefined) && (
          <div className="mt-2 flex items-center justify-end gap-3 text-[10px] font-semibold">
            {delta !== undefined && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5",
                  delta >= 0 ? "text-emerald-400" : "text-rose-400",
                )}
              >
                {delta >= 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                {delta >= 0 ? "+" : ""}
                {delta} MMR
              </span>
            )}
            {match.my_points !== undefined && <span className="text-amber-300">+{match.my_points} poin</span>}
          </div>
        )
      )}
      {match.note && <p className="mt-2 text-[11px] italic text-zinc-500">“{match.note}”</p>}
    </div>
  );
}
