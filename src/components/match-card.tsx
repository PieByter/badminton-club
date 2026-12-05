import { ArrowUpRight, ArrowDownRight, Swords } from "lucide-react";
import type { MatchCard as MatchCardType } from "@/lib/queries";
import { cn, formatDateShort } from "@/lib/utils";

export function MatchRow({ match, compact = false }: { match: MatchCardType; compact?: boolean }) {
  const team1Won = match.winner_team === 1;
  const delta = match.my_delta;

  return (
    <div className={cn("surface-soft p-3.5", compact && "rounded-xl p-3")}>
      <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <Swords className="size-3" />
          {match.format === "singles" ? "Singles" : "Doubles"}
        </span>
        <span>{formatDateShort(match.played_at.slice(0, 10))}</span>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className={cn("truncate text-right text-sm", team1Won ? "font-bold text-white" : "text-zinc-500")}>
          {match.team1_names}
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-black/40 px-2 py-1 font-mono text-sm font-bold">
          <span className={team1Won ? "text-neon" : "text-zinc-500"}>{match.team1_score}</span>
          <span className="text-zinc-700">:</span>
          <span className={!team1Won ? "text-neon" : "text-zinc-500"}>{match.team2_score}</span>
        </div>
        <div className={cn("truncate text-sm", !team1Won ? "font-bold text-white" : "text-zinc-500")}>
          {match.team2_names}
        </div>
      </div>
      {(delta !== undefined || match.my_points !== undefined) && (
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
      )}
      {match.note && <p className="mt-2 text-[11px] italic text-zinc-500">“{match.note}”</p>}
    </div>
  );
}
