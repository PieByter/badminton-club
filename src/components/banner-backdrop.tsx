"use client";

import type { BannerTheme } from "@/lib/banners";
import { getBannerTheme } from "@/lib/banners";
import { cn } from "@/lib/utils";
import { BannerParticles } from "./banner-particles";

const THEME_BG: Record<BannerTheme, string> = {
  grass:
    "bg-[radial-gradient(circle_at_18%_120%,rgba(34,197,94,0.38),transparent_55%),radial-gradient(circle_at_82%_0%,rgba(163,230,53,0.2),transparent_45%)] bg-[#07120b]",
  blackhole:
    "bg-[radial-gradient(circle_at_78%_50%,rgba(168,85,247,0.3),transparent_35%),radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.14),transparent_62%)] bg-[#05030b]",
  aurora:
    "bg-[radial-gradient(circle_at_15%_20%,rgba(52,211,153,0.28),transparent_42%),radial-gradient(circle_at_80%_30%,rgba(139,92,246,0.28),transparent_45%),radial-gradient(circle_at_50%_100%,rgba(34,211,238,0.22),transparent_52%)] bg-[#061015]",
  sakura:
    "bg-[radial-gradient(circle_at_20%_30%,rgba(251,113,133,0.3),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(244,114,182,0.22),transparent_45%)] bg-[#15070d]",
  sparkle:
    "bg-[radial-gradient(circle_at_50%_0%,rgba(96,165,250,0.28),transparent_45%),radial-gradient(circle_at_50%_100%,rgba(192,132,252,0.22),transparent_45%)] bg-[#060812]",
  grid:
    "bg-[radial-gradient(circle_at_50%_100%,rgba(236,72,153,0.22),transparent_50%),radial-gradient(circle_at_50%_0%,rgba(139,92,246,0.24),transparent_45%)] bg-[#090513]",
};

const GRASS_BLADES = Array.from({ length: 34 }, (_, index) => ({
  left: `${index * 3.1 - 2}%`,
  height: `${20 + (index % 7) * 6}%`,
  width: `${1.1 + (index % 4) * 0.35}%`,
  delay: `${(index % 9) * 0.19}s`,
  opacity: 0.4 + (index % 4) * 0.13,
}));

function ThemeLayers({ theme }: { theme: BannerTheme }) {
  if (theme === "grass") {
    return (
      <div className="banner-grass">
        {GRASS_BLADES.map((blade, index) => (
          <span
            key={index}
            className="banner-grass-blade"
            style={{
              left: blade.left,
              height: blade.height,
              width: blade.width,
              animationDelay: blade.delay,
              opacity: blade.opacity,
            }}
          />
        ))}
      </div>
    );
  }

  if (theme === "blackhole") {
    return (
      <div className="banner-blackhole">
        <span className="banner-blackhole-glow" />
        <span className="banner-blackhole-disk" />
        <span className="banner-blackhole-core" />
        <span className="banner-blackhole-pulse" />
      </div>
    );
  }

  if (theme === "aurora") {
    return (
      <div className="absolute inset-0">
        <span className="banner-aurora-blob left-[-10%] top-[-30%] size-[55%] bg-emerald-400/40" />
        <span className="banner-aurora-blob right-[0%] top-[-20%] size-[50%] bg-violet-500/35 [animation-delay:-4s]" />
        <span className="banner-aurora-blob bottom-[-45%] left-[25%] size-[60%] bg-cyan-400/30 [animation-delay:-8s]" />
      </div>
    );
  }

  if (theme === "sakura") {
    return (
      <div className="absolute inset-0">
        <span className="banner-sakura-glow left-[10%] top-[-20%] size-[45%]" />
        <span className="banner-sakura-glow right-[5%] bottom-[-30%] size-[35%] [animation-delay:-3s]" />
      </div>
    );
  }

  if (theme === "sparkle") {
    return (
      <div className="absolute inset-0">
        <span className="banner-sparkle-glow left-[15%] top-[10%] size-[35%]" />
        <span className="banner-sparkle-glow right-[10%] bottom-[5%] size-[40%] [animation-delay:-2s]" />
      </div>
    );
  }

  return (
    <div className="banner-grid">
      <span className="banner-grid-plane" />
    </div>
  );
}

export function BannerBackdrop({
  theme,
  photo,
  position = 50,
  className,
  preview = false,
  particles = true,
}: {
  theme: string;
  photo?: string;
  position?: number;
  className?: string;
  preview?: boolean;
  particles?: boolean;
}) {
  const config = getBannerTheme(theme);
  const safePosition = Math.min(100, Math.max(0, position));

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      <div
        className={cn("absolute inset-0", photo ? "bg-cover bg-no-repeat" : THEME_BG[config.key])}
        style={
          photo
            ? {
                backgroundImage: `url(${photo})`,
                backgroundPosition: `center ${safePosition}%`,
              }
            : undefined
        }
      />
      <div
        className={cn(
          "absolute inset-0",
          photo
            ? "bg-gradient-to-r from-ink/95 via-ink/55 to-ink/10"
            : "bg-gradient-to-r from-ink/75 via-ink/25 to-transparent",
        )}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent opacity-80" />
      <ThemeLayers theme={config.key} />
      {particles && <BannerParticles theme={config.key} />}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,transparent_0%,rgba(0,0,0,0.22)_100%)]" />
      <div className={cn("absolute inset-0 ring-1 ring-inset", preview ? "ring-white/10" : "ring-white/5")} />
    </div>
  );
}
