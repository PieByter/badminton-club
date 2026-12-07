import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, CalendarDays, Gift, Swords, Target, TrendingUp, Trophy } from "lucide-react";
import { AchievementsGrid } from "@/components/achievements";
import { BannerBackdrop } from "@/components/banner-backdrop";
import { FramedAvatar, TitleBadge } from "@/components/cosmetics";
import { MatchRow } from "@/components/match-card";
import { LevelBadge } from "@/components/level-badge";
import { StreakPanel, StreakPill } from "@/components/streak";
import { EmptyState, StatCard } from "@/components/ui";
import { buildAchievements, getPlayerProgress } from "@/lib/achievements";
import {
  getEquippedCosmetics,
  getLeaderboard,
  getMyTournamentCount,
  getUser,
  getUserBanner,
  getUserItems,
  getUserMatches,
  getUserStats,
} from "@/lib/queries";
import { getBannerTheme } from "@/lib/banners";
import { getLevel, nextLevel } from "@/lib/tiers";
import { cn, formatDateShort, formatPoints } from "@/lib/utils";

export const metadata: Metadata = { title: "Profil Pemain" };

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const player = getUser(Number(id));
  if (!player || player.status !== "approved") notFound();

  const stats = getUserStats(player.id);
  const matches = getUserMatches(player.id, 12);
  const leaderboard = getLeaderboard();
  const rank = leaderboard.findIndex((row) => row.id === player.id) + 1;
  const tournamentCount = getMyTournamentCount(player.id);
  const equipped = getEquippedCosmetics(player.id);
  const banner = getUserBanner(player.id);
  const background = equipped.background;
  const backgroundTheme = background ? getBannerTheme(background.payload) : null;
  const collectionCount = getUserItems(player.id).length;
  const level = getLevel(player.mmr);
  const next = nextLevel(player.mmr);
  const winRate = stats.matches > 0 ? Math.round((stats.wins / stats.matches) * 100) : 0;
  const progress = getPlayerProgress(player.id);
  const achievements = buildAchievements(progress);
  const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length;

  return (
    <div className="space-y-7">
      <Link href="/leaderboard" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-white">
        <ArrowLeft className="size-4" /> Kembali ke ranking
      </Link>

      <section
        className={cn(
          "relative overflow-hidden rounded-[2rem] border p-6 sm:p-9",
          level.border,
          background ? "min-h-[300px]" : "bg-panel/80",
        )}
      >
        {background && (
          <BannerBackdrop theme={background.payload} photo={banner.photo} position={banner.position} />
        )}
        <div className="court-lines pointer-events-none absolute inset-0 opacity-20" />
        <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-neon/10 blur-[90px]" />
        {backgroundTheme && (
          <div className="absolute right-5 top-5 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
            <span>{backgroundTheme.emoji}</span> {backgroundTheme.label}
          </div>
        )}

        <div className="relative flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div className="relative">
              <FramedAvatar
                name={player.name}
                color={player.avatar_color}
                size="xl"
                frameKey={equipped.frame?.payload}
                petKey={equipped.pet?.payload}
                petInteractive
                petName={equipped.pet?.name}
                petVariant={equipped.pet?.variant}
              />
              <span className={cn("absolute -bottom-2 -right-2 z-10 grid size-10 place-items-center rounded-full border-4 border-panel bg-black text-sm font-extrabold", rank === 1 ? "text-neon" : "text-zinc-300")}>
                #{rank}
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <LevelBadge mmr={player.mmr} />
                <StreakPill streak={progress.currentStreak} />
                {player.role === "admin" && (
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-zinc-400">
                    Admin
                  </span>
                )}
              </div>
              <h1 className="display mt-2 text-5xl leading-none text-white sm:text-6xl">{player.name}</h1>
              {equipped.title && (
                <TitleBadge
                  title={equipped.title.payload}
                  rarity={equipped.title.rarity}
                  className="mt-2"
                />
              )}
              <p className="mt-2 max-w-md text-sm italic text-zinc-400">
                “{player.caption || "No caption, just vibes."}”
              </p>
              <p className="mt-2 text-[11px] text-zinc-600">
                Anggota sejak {formatDateShort(player.created_at.slice(0, 10))}
              </p>
            </div>
          </div>

          <div className="w-full rounded-2xl border border-white/10 bg-black/30 p-4 sm:w-60">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">MMR Rating</p>
            <div className="mt-1 flex items-end justify-between">
              <p className="display text-5xl leading-none text-white">{player.mmr}</p>
              <span className={cn("text-xs font-bold", level.text)}>{level.name}</span>
            </div>
            {next ? (
              <div className="mt-3">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-neon" style={{ width: `${next.progress}%` }} />
                </div>
                <p className="mt-1.5 text-[10px] text-zinc-500">{next.remaining} MMR ke {next.next.name}</p>
              </div>
            ) : (
              <p className="mt-3 text-[10px] font-semibold text-amber-300">👑 Level tertinggi klub</p>
            )}
            <p className="mt-3 flex items-center gap-1.5 border-t border-white/5 pt-2 text-[10px] text-amber-300">
              <Gift className="size-3.5" /> {formatPoints(player.points)} poin cosmetics
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Match" value={stats.matches} icon={<Swords className="size-4" />} />
        <StatCard label="Menang" value={stats.wins} icon={<Trophy className="size-4" />} />
        <StatCard label="Win rate" value={`${winRate}%`} icon={<TrendingUp className="size-4" />} />
        <StatCard label="Turnamen" value={tournamentCount} icon={<CalendarDays className="size-4" />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <section className="surface p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Riwayat match</h2>
            </div>
            <span className="text-xs text-zinc-500">{stats.wins}W · {stats.losses}L</span>
          </div>
          {matches.length > 0 ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {matches.map((match) => (
                <MatchRow key={match.id} match={match} />
              ))}
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState icon={<Swords className="size-5" />} title="Belum ada match" description="Hasil match akan muncul setelah admin mencatatnya." />
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <div className="surface-soft p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="size-4 text-amber-300" />
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">Achievements</h2>
              </div>
              <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                {unlockedCount}/{achievements.length}
              </span>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-zinc-500">
              {progress.currentStreak > 0
                ? `${progress.currentStreak} minggu streak · best ${progress.bestStreak} minggu.`
                : "Belum ada session streak."}{" "}
              {progress.upsetWins > 0 && `${progress.upsetWins} upset win tercatat.`}
            </p>
            <a href="#achievements" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-neon hover:underline">
              Lihat semua achievement <ArrowLeft className="size-3 rotate-180" />
            </a>
          </div>

          <div className="surface-soft p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-500">Statistik singkat</p>
            <div className="mt-3 space-y-2 text-xs">
              <p className="flex justify-between text-zinc-400">
                <span>Total poin</span>
                <span className="font-bold text-amber-300">{formatPoints(player.points)}</span>
              </p>
              <p className="flex justify-between text-zinc-400">
                <span>Unique partner</span>
                <span className="font-bold text-white">{progress.uniquePartners}</span>
              </p>
              <p className="flex justify-between text-zinc-400">
                <span>Upset win</span>
                <span className="font-bold text-white">{progress.upsetWins}</span>
              </p>
              <p className="flex justify-between text-zinc-400">
                <span>Koleksi</span>
                <span className="font-bold text-white">{collectionCount} item</span>
              </p>
              <p className="flex justify-between text-zinc-400">
                <span>Posisi global</span>
                <span className="font-bold text-white">#{rank} dari {leaderboard.length}</span>
              </p>
            </div>
          </div>
        </aside>
      </div>

      <section id="achievements" className="surface p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-2">
            <Award className="size-4 text-amber-300" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Achievements</h2>
            <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              {unlockedCount}/{achievements.length}
            </span>
          </div>
          <p className="text-[11px] text-zinc-500">
            Achievement terbuka otomatis dari kehadiran, streak, match, upset, partner, dan MMR.
          </p>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-[0.34fr_0.66fr]">
          <StreakPanel current={progress.currentStreak} best={progress.bestStreak} />
          <AchievementsGrid achievements={achievements} className="sm:grid-cols-2 lg:grid-cols-3" />
        </div>
      </section>
    </div>
  );
}
