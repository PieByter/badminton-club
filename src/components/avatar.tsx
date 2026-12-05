import { AVATAR_COLORS } from "@/lib/tiers";
import { cn, initials } from "@/lib/utils";

const SIZES = {
  xs: "size-7 text-[10px]",
  sm: "size-9 text-xs",
  md: "size-11 text-sm",
  lg: "size-16 text-xl",
  xl: "size-24 text-3xl",
};

export function Avatar({
  name,
  color = "lime",
  size = "md",
  ring = false,
  className,
}: {
  name: string;
  color?: string;
  size?: keyof typeof SIZES;
  ring?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-extrabold uppercase",
        AVATAR_COLORS[color] ?? AVATAR_COLORS.lime,
        SIZES[size],
        ring && "ring-2 ring-ink ring-offset-2 ring-offset-white/10",
        className,
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function AvatarStack({
  players,
  max = 4,
  size = "xs",
}: {
  players: { id: number; name: string; avatar_color: string }[];
  max?: number;
  size?: keyof typeof SIZES;
}) {
  const shown = players.slice(0, max);
  const rest = players.length - shown.length;

  return (
    <div className="flex items-center">
      <div className="flex -space-x-2">
        {shown.map((player) => (
          <Avatar
            key={player.id}
            name={player.name}
            color={player.avatar_color}
            size={size}
            className="ring-2 ring-panel"
          />
        ))}
      </div>
      {rest > 0 && <span className="ml-2 text-xs font-semibold text-zinc-500">+{rest}</span>}
    </div>
  );
}
