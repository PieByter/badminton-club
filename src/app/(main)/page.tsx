import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Crown,
  Dumbbell,
  Flame,
  Gift,
  Medal,
  Newspaper,
  ShieldCheck,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { FramedAvatar, TitleBadge } from "@/components/cosmetics";
import { PetSprite } from "@/components/pets";
import { MatchRow } from "@/components/match-card";
import { SessionCard } from "@/components/session-card";
import { LevelBadge } from "@/components/level-badge";
import { StreakFlame, StreakPill } from "@/components/streak";
import { TournamentCard } from "@/components/tournament-card";
import { buttonStyles, EmptyState, SectionHeading } from "@/components/ui";
import {
  getLandingStats,
  getLatestArticles,
  getLeaderboard,
  getMembershipPlans,
  getRackets,
  getRecentMatches,
  getRewards,
  getTournaments,
  getUpcomingSessions,
} from "@/lib/queries";
import { getLevel, LEVEL_GROUPS, nextLevel } from "@/lib/tiers";
import { cn, formatPoints, formatRupiah } from "@/lib/utils";

export default function HomePage() {
  const stats = getLandingStats();
  const sessions = getUpcomingSessions(3);
  const leaderboard = getLeaderboard(5);
  const allLeaderboard = getLeaderboard();
  const tournaments = getTournaments().filter((t) => t.status === "registration" || t.status === "ongoing");
  const allRewards = getRewards();
  const rewards = ["Neon Circuit", "Net Ninja", "Bird", "Golden Ace"]
    .map((name) => allRewards.find((reward) => reward.name === name))
    .filter((reward): reward is (typeof allRewards)[number] => Boolean(reward));
  const recentMatches = getRecentMatches(3);
  const latestArticle = getLatestArticles(1)[0];
  const rackets = getRackets();
  const membershipPlans = getMembershipPlans();
  const clubPlan = membershipPlans.find((plan) => plan.name === "Club");
  const leader = leaderboard[0];
  const leaderLevel = leader ? getLevel(leader.mmr) : null;

  return (
    <div className="space-y-16 sm:space-y-20">
      {stats.members === 0 && (
        <div className="rounded-2xl border border-amber-400/25 bg-amber-400/5 p-4 text-sm text-amber-100/80">
          Database masih kosong. Jalankan <code className="rounded bg-black/30 px-1.5 py-0.5 text-amber-300">npm run db:seed</code>{" "}
          (dengan env Turso untuk Vercel) agar akun admin, sesi, dan data demo tersedia.
        </div>
      )}

      {/* HERO */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-panel via-[#07100b] to-[#040906] sm:rounded-[2.5rem]">
        <div className="court-lines pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-neon/10 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-32 left-1/4 size-80 rounded-full bg-court/20 blur-[100px]" />

        <div className="relative grid gap-12 p-6 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:p-12">
          <div className="animate-rise">
            <div className="inline-flex items-center gap-2 rounded-full border border-neon/20 bg-neon/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-neon">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-neon opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-neon" />
              </span>
              Komunitas badminton · Medan
            </div>

            <h1 className="display mt-5 text-[3.4rem] leading-[0.86] text-white sm:text-7xl lg:text-[5.4rem]">
              MAIN.
              <br />
              NAIK RANK.
              <br />
              <span className="text-neon">JADI LEGENDA.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
              Booking sesi main, pantau siapa yang ikut, kumpulkan poin, dan buktikan levelmu di lapangan.
              Satu tempat buat seluruh hidup badminton-mu.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/sessions" className={cn(buttonStyles.primary, "px-6 py-3")}>
                Lihat jadwal main <ArrowRight className="size-4" />
              </Link>
              <Link href="/register" className={cn(buttonStyles.dark, "px-6 py-3")}>
                Gabung klub
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5 text-neon" /> {stats.members} anggota aktif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Swords className="size-3.5 text-neon" /> {stats.matches} match tercatat
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5 text-neon" /> {stats.upcoming_sessions} sesi mendatang
              </span>
            </div>
          </div>

          {/* Player card */}
          <div className="relative mx-auto w-full max-w-sm animate-rise [animation-delay:120ms]">
            <div className="absolute inset-0 translate-x-4 translate-y-4 rotate-2 rounded-[2rem] border border-white/10 bg-white/[0.02]" />
            <div className="absolute inset-0 -translate-x-3 -translate-y-3 rounded-[2rem] border border-neon/20 bg-neon/[0.02]" />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#07110b] p-6 shadow-2xl">
              <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-neon/10 blur-3xl" />
              <div className="flex items-center justify-between">
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-zinc-500">Smash Club · Player Card</p>
                <ShieldCheck className="size-4 text-neon" />
              </div>

              {leader ? (
                <>
                  <div className="mt-5 flex items-end justify-between">
                    <div className="flex items-center gap-4">
                      <FramedAvatar
                        name={leader.name}
                        color={leader.avatar_color}
                        size="lg"
                        frameKey={leader.cosmetics?.frame?.payload}
                        petKey={leader.cosmetics?.pet?.payload}
                        petName={leader.cosmetics?.pet?.name}
                        petVariant={leader.cosmetics?.pet?.variant}
                      />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Top rank</p>
                        <p className="display text-3xl leading-none text-white">{leader.name}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <LevelBadge mmr={leader.mmr} />
                          {leader.cosmetics?.title && (
                            <TitleBadge
                              title={leader.cosmetics.title.payload}
                              rarity={leader.cosmetics.title.rarity}
                            />
                          )}
                          <StreakPill streak={leader.streak} />
                        </div>
                      </div>
                    </div>
                    <span className="display text-5xl leading-none text-white/10">#1</span>
                  </div>

                  <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                    “{leader.caption || "No caption, just vibes."}”
                  </p>

                  <div className="mt-5 rounded-2xl border border-white/10 bg-black/30 p-4">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-zinc-500">MMR Rating</p>
                        <p className="display text-4xl leading-none text-white">{leader.mmr}</p>
                      </div>
                      <p className="text-right text-[10px] text-zinc-500">
                        <span className={cn("text-sm font-extrabold", leaderLevel?.text)}>{leaderLevel?.name}</span>
                        <br />
                        {leaderLevel ? LEVEL_GROUPS[leaderLevel.group].short : ""}
                      </p>
                    </div>
                    {(() => {
                      const next = nextLevel(leader.mmr);
                      if (!next) {
                        return (
                          <p className="mt-3 text-[10px] font-semibold text-amber-300">
                            👑 Level tertinggi klub
                          </p>
                        );
                      }
                      return (
                        <div className="mt-3">
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full rounded-full bg-neon" style={{ width: `${next.progress}%` }} />
                          </div>
                          <p className="mt-1.5 text-[10px] text-zinc-500">
                            {next.remaining} MMR lagi ke <span className="text-neon">{next.next.name}</span>
                          </p>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5 text-center">
                      <p className="display text-xl text-white">{leader.matches}</p>
                      <p className="text-[9px] uppercase tracking-wide text-zinc-500">Match</p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5 text-center">
                      <p className="display text-xl text-white">{leader.wins}</p>
                      <p className="text-[9px] uppercase tracking-wide text-zinc-500">Win</p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5 text-center">
                      <p className="display text-xl text-amber-300">{formatPoints(leader.points)}</p>
                      <p className="text-[9px] uppercase tracking-wide text-zinc-500">Poin</p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-16 text-center text-sm text-zinc-500">
                  Belum ada anggota. Jadilah yang pertama!
                </div>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-[9px] uppercase tracking-[0.16em] text-zinc-600">
                <span>Season 2026</span>
                <span className="inline-flex items-center gap-1 text-neon">
                  <Flame className="size-3" /> Live ladder
                </span>
              </div>
            </div>

            <div className="absolute -right-4 top-24 rotate-3 rounded-2xl border border-neon/30 bg-[#0a130d] px-3.5 py-2.5 shadow-xl sm:-right-8">
              <p className="text-[8px] font-bold uppercase tracking-wider text-zinc-500">Match win</p>
              <p className="text-sm font-extrabold text-neon">+25 poin</p>
            </div>
            <div className="absolute -left-3 bottom-24 -rotate-3 rounded-2xl border border-white/10 bg-[#0a130d] px-3.5 py-2.5 shadow-xl sm:-left-7">
              <p className="text-[8px] font-bold uppercase tracking-wider text-zinc-500">Top level</p>
              <p className="text-sm font-extrabold text-white">{leaderLevel?.name ?? "A1"} 👑</p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="-mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Anggota aktif", value: stats.members, icon: Users },
          { label: "Match bulan ini", value: stats.matches_this_month, icon: Swords },
          { label: "Turnamen aktif", value: stats.tournaments, icon: Trophy },
          { label: "Total match", value: stats.matches, icon: Zap },
        ].map((item) => (
          <div key={item.label} className="surface-soft flex items-center gap-3 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-neon/10 text-neon">
              <item.icon className="size-4" />
            </span>
            <div>
              <p className="display text-2xl leading-none text-white">{formatPoints(item.value)}</p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">{item.label}</p>
            </div>
          </div>
        ))}
      </section>

      {/* SESSIONS */}
      <section>
        <SectionHeading
          index="01"
          eyebrow="Jadwal main"
          title="Sesi terdekat"
          description="Lihat siapa aja yang ikut dan amankan slotmu sebelum penuh."
          href="/sessions"
        />
        {sessions.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<CalendarDays className="size-5" />}
            title="Belum ada sesi mendatang"
            description="Admin sedang menyiapkan jadwal. Cek lagi nanti."
          />
        )}
      </section>

      {/* RANKING + TOURNAMENT */}
      <section className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <div>
          <SectionHeading
            index="02"
            eyebrow="Leaderboard"
            title="Papan peringkat"
            description="Ranking dihitung dari MMR (Elo). Menang lawan yang lebih kuat, naik lebih cepat."
            href="/leaderboard"
          />
          <div className="surface overflow-hidden">
            {leaderboard.length > 0 ? (
              <div className="divide-y divide-white/5">
                {leaderboard.map((player, index) => (
                  <Link
                    key={player.id}
                    href={`/players/${player.id}`}
                    className="group flex items-center gap-3 px-4 py-3.5 transition hover:bg-white/[0.03] sm:px-5"
                  >
                    <span
                      className={cn(
                        "display w-6 text-center text-xl",
                        index === 0 ? "text-neon" : index < 3 ? "text-zinc-300" : "text-zinc-600",
                      )}
                    >
                      {index + 1}
                    </span>
                    <FramedAvatar
                      name={player.name}
                      color={player.avatar_color}
                      size="sm"
                      frameKey={player.cosmetics?.frame?.payload}
                      petKey={player.cosmetics?.pet?.payload}
                      petName={player.cosmetics?.pet?.name}
                      petVariant={player.cosmetics?.pet?.variant}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-bold text-white transition group-hover:text-neon">
                          {player.name}
                        </p>
                        {player.streak > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-orange-300">
                            <StreakFlame streak={player.streak} showEmbers={false} compact />
                            {player.streak}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] text-zinc-500">{player.caption || "Member Smash Club"}</p>
                    </div>
                    <LevelBadge mmr={player.mmr} className="hidden sm:inline-flex" />
                    <div className="w-16 text-right">
                      <p className="font-mono text-sm font-bold text-white">{player.mmr}</p>
                      <p className="text-[10px] text-zinc-500">{formatPoints(player.points)} pts</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-zinc-500">Belum ada data ranking.</div>
            )}
            <div className="flex items-center justify-between border-t border-white/5 bg-white/[0.02] px-5 py-3">
              <p className="text-[11px] text-zinc-500">{allLeaderboard.length} anggota terdaftar</p>
              <Link href="/leaderboard" className="inline-flex items-center gap-1 text-xs font-bold text-neon hover:underline">
                Ranking lengkap <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>

          {recentMatches.length > 0 && (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {recentMatches.map((match) => (
                <MatchRow key={match.id} match={match} compact />
              ))}
            </div>
          )}
        </div>

        <div>
          <SectionHeading index="03" eyebrow="Turnamen" title="Ajang bergengsi" href="/tournaments" linkLabel="Semua turnamen" />
          <div className="space-y-4">
            {tournaments.slice(0, 2).map((tournament) => (
              <TournamentCard key={tournament.id} tournament={tournament} />
            ))}
            {tournaments.length === 0 && (
              <EmptyState
                icon={<Trophy className="size-5" />}
                title="Belum ada turnamen aktif"
                description="Turnamen bulanan & tahunan akan muncul di sini."
              />
            )}
          </div>

          <div className="surface-soft mt-4 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Medal className="size-4 text-neon" />
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-300">Cara naik level</p>
            </div>
            <div className="space-y-2 text-xs text-zinc-500">
              <p className="flex items-center justify-between">
                <span>Hadir sesi main</span>
                <span className="font-bold text-amber-300">+10 poin</span>
              </p>
              <p className="flex items-center justify-between">
                <span>Menang match</span>
                <span className="font-bold text-amber-300">+25 poin</span>
              </p>
              <p className="flex items-center justify-between">
                <span>Menang lawan MMR tinggi</span>
                <span className="font-bold text-neon">+MMR besar</span>
              </p>
            </div>
            <Link href="/leaderboard" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-zinc-400 hover:text-neon">
              Pelajari sistem MMR <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* REWARDS */}
      <section>
        <SectionHeading
          index="04"
          eyebrow="Cosmetic shop"
          title="Poin jadi identitas"
          description="Kumpulkan poin dari tiap sesi dan match, tukar dengan frame avatar, special title, dan pet."
          href="/rewards"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {rewards.map((reward) => (
            <Link
              key={reward.id}
              href="/rewards"
              className="surface group p-4 transition hover:border-neon/30 hover:bg-panel-2"
            >
              <div className="flex items-start justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-white/5 transition group-hover:scale-110">
                  {reward.kind === "frame" ? (
                    <FramedAvatar name="SC" size="sm" frameKey={reward.payload} />
                  ) : reward.kind === "title" ? (
                    <Star className="size-5 text-neon" />
                  ) : (
                    <PetSprite pet={reward.payload} size="lg" />
                  )}
                </span>
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-zinc-500">
                  {reward.kind === "frame" ? "Frame" : reward.kind === "title" ? "Title" : "Pet"}
                </span>
              </div>
              <p className="mt-3 line-clamp-2 text-sm font-bold leading-snug text-white">{reward.name}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-amber-300">
                <Gift className="size-3.5" /> {formatPoints(reward.cost_points)} poin
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* INFO */}
      <section>
        <SectionHeading
          index="05"
          eyebrow="Info klub"
          title="Naik level di luar lapangan"
          description="Spek raket, tips teknik, berita klub, dan membership untuk main lebih rutin."
        />
        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/rackets" className="surface group relative overflow-hidden p-5 transition hover:border-neon/25">
            <span className="grid size-11 place-items-center rounded-xl bg-neon/10 text-neon">
              <Dumbbell className="size-5" />
            </span>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">Raket & gear</p>
            <h3 className="display mt-1 text-2xl leading-none text-white group-hover:text-neon">
              {rackets.length} raket di katalog
            </h3>
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-500">
              {rackets
                .slice(0, 2)
                .map((racket) => `${racket.brand} ${racket.model}`)
                .join(" · ")}
            </p>
            <p className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-zinc-400 group-hover:text-neon">
              Lihat spek <ArrowUpRight className="size-3.5" />
            </p>
          </Link>

          <Link href={latestArticle ? `/news/${latestArticle.slug}` : "/news"} className="surface group relative overflow-hidden p-5 transition hover:border-neon/25">
            <span className="grid size-11 place-items-center rounded-xl bg-sky-400/10 text-sky-300">
              <Newspaper className="size-5" />
            </span>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">News & tips</p>
            <h3 className="mt-1 line-clamp-2 text-lg font-bold leading-snug text-white group-hover:text-neon">
              {latestArticle?.title ?? "Tips dan berita klub"}
            </h3>
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-500">
              {latestArticle?.excerpt ?? "Panduan teknik, gear, dan cerita dari lapangan."}
            </p>
            <p className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-zinc-400 group-hover:text-neon">
              Baca artikel <ArrowUpRight className="size-3.5" />
            </p>
          </Link>

          <Link href="/membership" className="surface group relative overflow-hidden p-5 transition hover:border-amber-400/30">
            <span className="grid size-11 place-items-center rounded-xl bg-amber-400/10 text-amber-300">
              <Crown className="size-5" />
            </span>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">Membership</p>
            <h3 className="display mt-1 text-2xl leading-none text-white group-hover:text-amber-300">
              Club mulai {clubPlan ? formatRupiah(clubPlan.price) : "Rp150.000"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-500">
              Basic gratis. Club & Pro dapat prioritas slot, free stringing, coaching, dan benefit lainnya.
            </p>
            <p className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-zinc-400 group-hover:text-amber-300">
              Lihat paket <ArrowUpRight className="size-3.5" />
            </p>
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden rounded-[2rem] border border-neon/20 bg-gradient-to-br from-neon/10 via-panel to-panel p-7 sm:p-12">
        <div className="court-lines pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -right-10 -top-10 size-64 rounded-full bg-neon/15 blur-3xl" />
        <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-neon">
              <Sparkles className="size-3.5" /> Membership
            </p>
            <h2 className="display mt-3 text-4xl leading-[0.9] text-white sm:text-6xl">
              SIAP TURUN
              <br />
              KE LAPANGAN?
            </h2>
            <p className="mt-3 max-w-md text-sm text-zinc-400">
              Daftar gratis, tunggu approval admin, lalu langsung join sesi main berikutnya. Level pemula atau
              pro, semua welcome.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3">
            <Link href="/register" className={cn(buttonStyles.primary, "px-7 py-3.5")}>
              Daftar sekarang <ArrowRight className="size-4" />
            </Link>
            <Link href="/login" className={cn(buttonStyles.dark, "px-7 py-3.5")}>
              Sudah anggota? Masuk
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute right-1/4 top-4 hidden animate-float text-6xl opacity-10 lg:block">
          🏸
        </div>
      </section>

      {/* podium deco */}
      <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.3em] text-zinc-700">
        <Crown className="size-3" /> Play hard · Rank up · Repeat <Crown className="size-3" />
      </div>
    </div>
  );
}
