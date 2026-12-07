import type { Metadata } from "next";
import Link from "next/link";
import { Crown, Flame, Info, Medal, Search, Sparkles, Swords, TrendingUp, Trophy } from "lucide-react";
import { FramedAvatar, TitleBadge } from "@/components/cosmetics";
import { LevelBadge } from "@/components/level-badge";
import { StreakFlame, StreakPill } from "@/components/streak";
import { PageHeader } from "@/components/ui";
import { getLeaderboard } from "@/lib/queries";
import { LEVEL_GROUPS, LEVELS, nextLevel } from "@/lib/tiers";
import { cn, formatPoints } from "@/lib/utils";

export const metadata: Metadata = { title: "Ranking" };

const PODIUM_STYLES = [
  {
    wrapper: "md:-mt-5 border-neon/30 bg-gradient-to-b from-neon/[0.12] to-panel",
    rank: "text-neon",
    label: "Champion",
  },
  { wrapper: "border-white/10 bg-panel/80", rank: "text-zinc-300", label: "Runner-up" },
  { wrapper: "border-amber-500/20 bg-panel/80", rank: "text-amber-400", label: "Third place" },
];

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const all = getLeaderboard();
  const query = (q ?? "").trim().toLowerCase();
  const rows = query
    ? all.filter((player) => `${player.name} ${player.caption}`.toLowerCase().includes(query))
    : all;
  const rankMap = new Map(all.map((player, index) => [player.id, index + 1]));
  const top3 = all.slice(0, 3);
  const podium = [top3[1], top3[0], top3[2]].filter(Boolean);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Ranking & MMR"
        title="Papan Peringkat"
        description="Sistem rating Elo: menang lawan yang lebih kuat memberi MMR lebih besar. Level naik otomatis sesuai MMR."
        action={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Total anggota</p>
            <p className="display text-3xl leading-none text-white">{all.length}</p>
          </div>
        }
      />

      {!query && podium.length > 0 && (
        <div className="grid gap-3 pt-4 md:grid-cols-3">
          {podium.map((player) => {
            const place = rankMap.get(player.id) ?? 0;
            const style = PODIUM_STYLES[place - 1] ?? PODIUM_STYLES[1];
            const next = nextLevel(player.mmr);
            return (
              <Link
                key={player.id}
                href={`/players/${player.id}`}
                className={cn(
                  "group relative overflow-hidden rounded-3xl border p-5 transition hover:border-neon/40",
                  style.wrapper,
                )}
              >
                {place === 1 && (
                  <>
                    <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-neon/15 blur-3xl" />
                    <Crown className="absolute right-5 top-5 size-5 text-neon" />
                  </>
                )}
                <div className="relative flex items-center gap-4">
                  <div className="relative">
                    <FramedAvatar
                      name={player.name}
                      color={player.avatar_color}
                      size="lg"
                      frameKey={player.cosmetics?.frame?.payload}
                      petKey={player.cosmetics?.pet?.payload}
                      petName={player.cosmetics?.pet?.name}
                      petVariant={player.cosmetics?.pet?.variant}
                    />
                    <span
                      className={cn(
                        "absolute -bottom-2 -right-2 z-10 grid size-7 place-items-center rounded-full border-2 border-panel bg-black text-xs font-extrabold",
                        style.rank,
                      )}
                    >
                      {place}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">{style.label}</p>
                    <p className="display truncate text-3xl leading-none text-white group-hover:text-neon">
                      {player.name}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <LevelBadge mmr={player.mmr} />
                      {player.cosmetics?.title && (
                        <TitleBadge
                          title={player.cosmetics.title.payload}
                          rarity={player.cosmetics.title.rarity}
                        />
                      )}
                      <StreakPill streak={player.streak} />
                    </div>
                  </div>
                </div>

                <div className="relative mt-5 grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-white/5 bg-black/20 p-2.5 text-center">
                    <p className="display text-2xl leading-none text-neon">{player.mmr}</p>
                    <p className="mt-0.5 text-[9px] uppercase tracking-wide text-zinc-500">MMR</p>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-black/20 p-2.5 text-center">
                    <p className="display text-2xl leading-none text-white">{player.wins}</p>
                    <p className="mt-0.5 text-[9px] uppercase tracking-wide text-zinc-500">Win</p>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-black/20 p-2.5 text-center">
                    <p className="display text-2xl leading-none text-amber-300">{formatPoints(player.points)}</p>
                    <p className="mt-0.5 text-[9px] uppercase tracking-wide text-zinc-500">Poin</p>
                  </div>
                </div>

                {next && (
                  <div className="relative mt-3">
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-neon/80" style={{ width: `${next.progress}%` }} />
                    </div>
                    <p className="mt-1 text-[10px] text-zinc-500">
                      {next.remaining} MMR ke {next.next.name}
                    </p>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}

      <section className="grid gap-6 lg:grid-cols-[1.55fr_0.45fr]">
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Trophy className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Klasemen lengkap</h2>
            </div>
            <form className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
              <input
                name="q"
                defaultValue={q ?? ""}
                placeholder="Cari nama anggota..."
                className="field py-2 pl-10 pr-16 text-xs"
              />
              <button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-white/15"
              >
                Cari
              </button>
            </form>
          </div>

          <div className="surface overflow-hidden">
            <div className="hidden grid-cols-[2.5rem_minmax(0,1fr)_7rem_4rem_4.5rem_5.5rem] gap-3 border-b border-white/10 bg-white/[0.02] px-5 py-2.5 text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500 sm:grid">
              <span>#</span>
              <span>Pemain</span>
              <span>Level</span>
              <span className="text-right">W–L</span>
              <span className="text-right">Win%</span>
              <span className="text-right">MMR</span>
            </div>

            {rows.length > 0 ? (
              <div className="divide-y divide-white/5">
                {rows.map((player) => {
                  const rank = rankMap.get(player.id) ?? 0;
                  const winRate = player.matches > 0 ? Math.round((player.wins / player.matches) * 100) : 0;
                  return (
                    <Link
                      key={player.id}
                      href={`/players/${player.id}`}
                      className="group grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition hover:bg-white/[0.03] sm:grid-cols-[2.5rem_minmax(0,1fr)_7rem_4rem_4.5rem_5.5rem] sm:px-5"
                    >
                      <span
                        className={cn(
                          "display text-center text-xl",
                          rank === 1 ? "text-neon" : rank <= 3 ? "text-zinc-300" : "text-zinc-600",
                        )}
                      >
                        {rank}
                      </span>
                      <div className="flex min-w-0 items-center gap-3">
                        <FramedAvatar
                          name={player.name}
                          color={player.avatar_color}
                          size="sm"
                          frameKey={player.cosmetics?.frame?.payload}
                          petKey={player.cosmetics?.pet?.payload}
                          petName={player.cosmetics?.pet?.name}
                          petVariant={player.cosmetics?.pet?.variant}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-sm font-bold text-white group-hover:text-neon">{player.name}</p>
                            {player.cosmetics?.title && (
                              <TitleBadge
                                title={player.cosmetics.title.payload}
                                rarity={player.cosmetics.title.rarity}
                                className="hidden md:inline-flex"
                              />
                            )}
                            {player.streak > 0 && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-orange-300">
                                <StreakFlame streak={player.streak} showEmbers={false} compact />
                                {player.streak}
                              </span>
                            )}
                          </div>
                          <p className="truncate text-[11px] text-zinc-500">
                            {player.caption || "Member Smash Club"}
                          </p>
                        </div>
                      </div>
                      <LevelBadge mmr={player.mmr} className="hidden sm:inline-flex" />
                      <span className="hidden text-right font-mono text-xs text-zinc-400 sm:block">
                        {player.wins}–{player.matches - player.wins}
                      </span>
                      <span className="hidden text-right text-xs text-zinc-400 sm:block">{winRate}%</span>
                      <div className="text-right">
                        <p className="font-mono text-sm font-bold text-white">{player.mmr}</p>
                        <p className="text-[10px] text-zinc-500">{formatPoints(player.points)} pts</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="p-10 text-center text-sm text-zinc-500">
                {query ? `Tidak ada anggota dengan nama “${q}”.` : "Belum ada anggota terdaftar."}
              </div>
            )}
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-zinc-600">
            <Info className="size-3.5" /> Ranking diperbarui otomatis setiap kali admin mencatat hasil match.
          </p>
        </div>

        <aside className="space-y-4">
          <div className="surface-soft p-5">
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-neon" />
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">Cara kerja MMR</h3>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-500">
              MMR memakai sistem Elo. Setiap pemain mulai dari <span className="text-white">1200</span> (level C1).
              Kalau kamu menang lawan pemain dengan MMR lebih tinggi, kenaikan MMR-mu lebih besar. Kalah dari pemain
              yang lebih lemah juga lebih menyakitkan.
            </p>
            <div className="mt-3 rounded-xl border border-white/5 bg-black/20 p-3 font-mono text-[10px] text-zinc-400">
              1 / (1 + 10^((opp − you)/400))
            </div>
            <p className="mt-2 text-[10px] text-zinc-600">K-factor: 32 singles · 24 doubles.</p>
          </div>

          <div className="surface-soft p-5">
            <div className="flex items-center gap-2">
              <Medal className="size-4 text-amber-300" />
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">Pembagian level</h3>
            </div>
            <p className="mt-2 text-[10px] text-zinc-500">
              <span className="font-bold text-amber-300">A1</span> tertinggi ·{" "}
              <span className="font-bold text-stone-300">D2</span> terendah
            </p>
            <div className="mt-3 space-y-2">
              {(["A", "B", "C", "D"] as const).map((key) => {
                const group = LEVEL_GROUPS[key];
                const levels = LEVELS.filter((level) => level.group === key).sort((a, b) => b.min - a.min);
                return (
                  <div key={key} className={cn("rounded-xl border p-2.5", group.border)}>
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn("text-[11px] font-extrabold", group.text)}>
                        {group.emoji} {group.label}
                      </span>
                    </div>
                    <p className="mt-1 text-[9px] leading-relaxed text-zinc-500">{group.description}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {levels.map((level) => (
                        <span
                          key={level.name}
                          title={level.description}
                          className={cn(
                            "rounded-md border px-1.5 py-0.5 font-mono text-[9px] font-bold",
                            level.bg,
                            level.border,
                            level.text,
                          )}
                        >
                          {level.name}
                          <span className="ml-1 font-sans font-medium opacity-60">
                            {level.max === Number.POSITIVE_INFINITY
                              ? `${level.min}+`
                              : level.min === 0
                                ? `<${level.max + 1}`
                                : `${level.min}–${level.max}`}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-[9px] leading-relaxed text-zinc-600">
              Contoh: 1.840 MMR = A1, 1.770 MMR = A2, 1.450 MMR = B2, 1.200 MMR = C1, 950 MMR = D1.
            </p>
          </div>

          <div className="surface-soft p-5">
            <div className="flex items-center gap-2">
              <Swords className="size-4 text-neon" />
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">Poin cosmetics</h3>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <p className="flex justify-between text-zinc-400">
                <span>Hadir sesi</span>
                <span className="font-bold text-amber-300">+10</span>
              </p>
              <p className="flex justify-between text-zinc-400">
                <span>Menang match</span>
                <span className="font-bold text-amber-300">+25</span>
              </p>
              <p className="flex justify-between text-zinc-400">
                <span>Kalah match</span>
                <span className="font-bold text-amber-300">+5</span>
              </p>
            </div>
            <Link href="/rewards" className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-neon/10 py-2 text-xs font-bold text-neon ring-1 ring-neon/20 transition hover:bg-neon/15">
              <Sparkles className="size-3.5" /> Tukar poin
            </Link>
          </div>

          <div className="surface-soft p-5">
            <div className="flex items-center gap-2">
              <Flame className="size-4 fill-orange-500 text-amber-300" />
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">Session streak</h3>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-zinc-500">
              Hadir tiap minggu bikin streak naik. Api membesar di milestone:
            </p>
            <div className="mt-3 flex items-end justify-between gap-1">
              {[5, 10, 20, 30, 50].map((milestone) => (
                <div key={milestone} className="flex flex-1 flex-col items-center gap-1">
                  <StreakFlame streak={milestone} showEmbers={false} />
                  <span className="font-mono text-[9px] font-bold text-orange-300">{milestone}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[9px] leading-relaxed text-zinc-600">
              Flame tampil di profil, header, dan ranking. Streak dihitung per minggu, bukan per match.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
