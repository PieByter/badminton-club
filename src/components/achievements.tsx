import { Check, Lock } from "lucide-react";
import type { Achievement } from "@/lib/achievements";
import { cn } from "@/lib/utils";

export function AchievementCard({ achievement }: { achievement: Achievement }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border p-3 transition",
        achievement.unlocked
          ? "border-amber-400/20 bg-gradient-to-br from-amber-400/[0.06] to-transparent"
          : "border-white/5 bg-white/[0.02]",
      )}
      title={achievement.description}
    >
      <div className="flex items-start justify-between gap-2">
        <span className={cn("text-xl", !achievement.unlocked && "opacity-40 grayscale")}>{achievement.emoji}</span>
        <span
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-full",
            achievement.unlocked ? "bg-emerald-500/10 text-emerald-300" : "bg-white/5 text-zinc-600",
          )}
        >
          {achievement.unlocked ? <Check className="size-3" /> : <Lock className="size-3" />}
        </span>
      </div>
      <p className={cn("mt-2 truncate text-[11px] font-bold", achievement.unlocked ? "text-white" : "text-zinc-400")}>
        {achievement.name}
      </p>
      <p className="mt-0.5 line-clamp-2 min-h-7 text-[9px] leading-relaxed text-zinc-500">
        {achievement.description}
      </p>
      <div className="mt-2">
        <div className="h-1 overflow-hidden rounded-full bg-white/10">
          <div
            className={cn(
              "h-full rounded-full",
              achievement.unlocked ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-white/25",
            )}
            style={{ width: `${achievement.progress}%` }}
          />
        </div>
        <p className="mt-1 flex justify-between text-[8px] font-semibold uppercase tracking-wider text-zinc-600">
          <span>{achievement.unlocked ? "Tercapai" : `${achievement.value}/${achievement.target}`}</span>
          <span>{achievement.progress}%</span>
        </p>
      </div>
    </div>
  );
}

export function AchievementsGrid({
  achievements,
  className,
}: {
  achievements: Achievement[];
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4", className)}>
      {achievements.map((achievement) => (
        <AchievementCard key={achievement.id} achievement={achievement} />
      ))}
    </div>
  );
}
