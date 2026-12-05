import { getLevel } from "@/lib/tiers";
import { cn } from "@/lib/utils";

export function LevelBadge({ mmr, className }: { mmr: number; className?: string }) {
  const level = getLevel(mmr);
  return (
    <span
      title={`${level.name} — ${level.description}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider",
        level.text,
        level.bg,
        level.border,
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {level.name}
    </span>
  );
}
