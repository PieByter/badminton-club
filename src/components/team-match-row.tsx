import { Swords } from "lucide-react";
import type { TeamMatch } from "@/lib/queries";
import { cn, formatDateShort } from "@/lib/utils";

export function TeamMatchRow({ match, compact = false }: { match: TeamMatch; compact?: boolean }) {
  const team1Won = match.winner_team_id === match.team1_id;

  return (
    <div className={cn("surface-soft p-3.5", compact && "rounded-xl p-3")}>
      <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <Swords className="size-3" /> Team match
        </span>
        <span>{formatDateShort(match.played_at.slice(0, 10))}</span>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className={cn("truncate text-right text-sm", team1Won ? "font-bold text-white" : "text-zinc-500")}>
          {match.team1_name}
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-black/40 px-2 py-1 font-mono text-sm font-bold">
          <span className={team1Won ? "text-neon" : "text-zinc-500"}>{match.score1}</span>
          <span className="text-zinc-700">:</span>
          <span className={!team1Won ? "text-neon" : "text-zinc-500"}>{match.score2}</span>
        </div>
        <div className={cn("truncate text-sm", !team1Won ? "font-bold text-white" : "text-zinc-500")}>
          {match.team2_name}
        </div>
      </div>
      {match.note && <p className="mt-2 text-[11px] italic text-zinc-500">“{match.note}”</p>}
    </div>
  );
}
