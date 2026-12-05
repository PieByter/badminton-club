import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock, MapPin, Users } from "lucide-react";
import type { SessionWithPlayers } from "@/lib/queries";
import { LEVEL_LABELS, SESSION_STATUS_LABELS } from "@/lib/tiers";
import { cn, dateParts, formatTime, relativeDay } from "@/lib/utils";
import { AvatarStack } from "./avatar";

export function SessionCard({ session, featured = false }: { session: SessionWithPlayers; featured?: boolean }) {
  const parts = dateParts(session.date);
  const joined = session.players.filter((p) => p.status === "joined" || p.status === "attended");
  const full = session.joinedCount >= session.capacity;
  const progress = Math.min(100, Math.round((session.joinedCount / session.capacity) * 100));
  const isPast = session.status === "completed" || session.status === "cancelled";

  return (
    <Link
      href={`/sessions/${session.id}`}
      className={cn(
        "surface group relative flex flex-col overflow-hidden p-5 transition hover:border-neon/30 hover:bg-panel-2/90",
        featured && "sm:flex-row sm:items-stretch",
      )}
    >
      <div className={cn("flex items-start gap-4", featured && "sm:flex-1")}>
        <div className="grid w-14 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] py-2">
          <span className="display text-3xl leading-none text-white">{parts.day}</span>
          <span className="text-[10px] font-bold tracking-[0.18em] text-neon">{parts.month}</span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-zinc-500">{relativeDay(session.date)}</span>
            {session.status !== "open" && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                  session.status === "completed"
                    ? "bg-zinc-500/15 text-zinc-400"
                    : session.status === "cancelled"
                      ? "bg-rose-500/15 text-rose-300"
                      : "bg-amber-500/15 text-amber-300",
                )}
              >
                {SESSION_STATUS_LABELS[session.status]}
              </span>
            )}
          </div>
          <h3 className="mt-0.5 truncate text-base font-bold text-white transition group-hover:text-neon">
            {session.title}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5 text-zinc-500" />
              {formatTime(session.start_time)}–{formatTime(session.end_time)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5 text-zinc-500" />
              {session.venue}
              {session.court && ` · ${session.court}`}
            </span>
            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
              {LEVEL_LABELS[session.level]}
            </span>
          </div>
        </div>

        <ArrowUpRight className="size-4 shrink-0 text-zinc-600 transition group-hover:text-neon" />
      </div>

      <div className={cn("mt-4 flex items-center justify-between gap-4", featured && "sm:mt-0 sm:w-52 sm:flex-col sm:items-end sm:justify-between sm:border-l sm:border-white/10 sm:pl-5")}>
        {joined.length > 0 ? (
          <AvatarStack players={joined} max={featured ? 3 : 5} />
        ) : (
          <span className="text-xs text-zinc-600">Belum ada pemain</span>
        )}
        <div className={cn("w-full max-w-[140px]", !featured && "hidden sm:block")}>
          <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-zinc-500">
            <span className={cn("inline-flex items-center gap-1", full && "text-amber-300")}>
              <Users className="size-3" />
              {session.joinedCount}/{session.capacity}
            </span>
            {session.waitlistCount > 0 && <span className="text-amber-400">+{session.waitlistCount} waitlist</span>}
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className={cn("h-full rounded-full", full ? "bg-amber-400" : "bg-neon")}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        {isPast && (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-zinc-600">
            <CalendarDays className="size-3" /> Arsip
          </span>
        )}
      </div>
    </Link>
  );
}
