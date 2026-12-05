import { Flame } from "lucide-react";
import { nextStreakMilestone, STREAK_LABELS, streakTier } from "@/lib/streak";
import { cn } from "@/lib/utils";

const FLAME_SIZES = ["size-4", "size-4", "size-5", "size-7", "size-9", "size-11", "size-14"];

const GLOWS = [
  "drop-shadow-none",
  "drop-shadow-[0_0_6px_rgba(251,146,60,0.45)]",
  "drop-shadow-[0_0_10px_rgba(251,146,60,0.65)]",
  "drop-shadow-[0_0_14px_rgba(249,115,22,0.75)]",
  "drop-shadow-[0_0_20px_rgba(239,68,68,0.85)]",
  "drop-shadow-[0_0_26px_rgba(239,68,68,0.95)]",
  "drop-shadow-[0_0_34px_rgba(251,191,36,1)]",
];

export function StreakFlame({
  streak,
  className,
  showEmbers = true,
  compact = false,
}: {
  streak: number;
  className?: string;
  showEmbers?: boolean;
  compact?: boolean;
}) {
  const tier = streakTier(streak);
  const index = compact ? 1 : Math.min(FLAME_SIZES.length - 1, tier + 1);
  const active = streak > 0;

  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      title={active ? `${streak} minggu streak · ${STREAK_LABELS[tier]}` : "Belum ada streak"}
    >
      {tier >= 1 && (
        <span className="animate-streak-glow absolute inset-0 rounded-full bg-orange-500/25 blur-xl" />
      )}
      {tier >= 3 && showEmbers && (
        <>
          <span className="animate-ember absolute -top-1 left-1/2 size-1 rounded-full bg-amber-300" />
          <span
            className="animate-ember absolute -top-2 left-1/3 size-1 rounded-full bg-orange-400"
            style={{ animationDelay: "0.5s" }}
          />
          <span
            className="animate-ember absolute -top-1 right-1/3 size-1 rounded-full bg-yellow-300"
            style={{ animationDelay: "0.9s" }}
          />
        </>
      )}
      <Flame
        className={cn(
          "relative z-10 transition-all",
          FLAME_SIZES[index],
          GLOWS[index],
          active ? "animate-flame fill-orange-500 text-amber-300" : "fill-zinc-700/60 text-zinc-600",
        )}
      />
    </span>
  );
}

const PILL_STYLES = [
  "border-zinc-500/20 bg-zinc-500/5 text-zinc-400",
  "border-orange-400/20 bg-orange-400/5 text-orange-300",
  "border-orange-400/30 bg-orange-400/10 text-orange-300",
  "border-rose-400/30 bg-rose-400/10 text-rose-300",
  "border-rose-400/40 bg-rose-400/15 text-rose-200",
  "border-amber-400/40 bg-amber-400/15 text-amber-200",
  "border-yellow-400/50 bg-yellow-400/20 text-yellow-100",
];

export function StreakPill({ streak, className }: { streak: number; className?: string }) {
  if (streak <= 0) return null;
  const tier = streakTier(streak);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold",
        PILL_STYLES[tier + 1],
        className,
      )}
      title={`${streak} minggu berturut-turut hadir · ${STREAK_LABELS[tier]}`}
    >
      <StreakFlame streak={streak} showEmbers={false} compact />
      <span className="font-mono text-[11px]">{streak}</span>
      <span className="text-[8px] uppercase tracking-wider opacity-70">streak</span>
    </span>
  );
}

export function StreakPanel({
  current,
  best,
  className,
}: {
  current: number;
  best: number;
  className?: string;
}) {
  const tier = streakTier(current);
  const next = nextStreakMilestone(current);
  const progress = next ? Math.min(100, Math.round((current / next) * 100)) : 100;

  return (
    <div className={cn("surface-soft flex h-fit flex-col gap-4 self-start p-5", className)}>
      <div className="flex items-center gap-4">
        <div className="relative grid size-20 shrink-0 place-items-center rounded-2xl border border-orange-400/20 bg-gradient-to-b from-orange-500/10 to-transparent">
          <StreakFlame streak={current} className="scale-150" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">Session streak</p>
          <p className="display text-5xl leading-none text-white">
            {current}
            <span className="ml-1 text-base text-zinc-500">minggu</span>
          </p>
          <p className="mt-1 text-xs font-semibold text-orange-300">
            {current > 0 ? STREAK_LABELS[tier] : "Belum ada streak"}
          </p>
        </div>
      </div>

      <div>
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-500">
          <span>{next ? `${next - current} minggu lagi ke milestone ${next}` : "Milestone tertinggi tercapai"}</span>
          <span>Best {best} minggu</span>
        </div>
      </div>

      <p className="text-[10px] leading-relaxed text-zinc-600">
        Streak dihitung dari kehadiran di sesi main setiap minggu. Api membesar di milestone 5, 10, 20, 30, dan 50
        minggu.
      </p>
    </div>
  );
}
