import { getTier } from "@/lib/tiers";
import { cn } from "@/lib/utils";

export function TierBadge({
  mmr,
  showEmoji = true,
  className,
}: {
  mmr: number;
  showEmoji?: boolean;
  className?: string;
}) {
  const tier = getTier(mmr);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide",
        tier.text,
        tier.bg,
        tier.border,
        className,
      )}
    >
      {showEmoji && <span aria-hidden="true">{tier.emoji}</span>}
      {tier.name}
    </span>
  );
}
