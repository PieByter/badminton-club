import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  CalendarDays,
  Gift,
  History,
  KeyRound,
  Palette,
  ReceiptText,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import { AchievementsGrid } from "@/components/achievements";
import { BannerBackdrop } from "@/components/banner-backdrop";
import { BannerStudio } from "@/components/banner-studio";
import { FramedAvatar, RarityPill, TitleBadge } from "@/components/cosmetics";
import { PetSprite } from "@/components/pets";
import { PasswordForm } from "@/components/password-form";
import { ProfileForm } from "@/components/profile-form";
import { LevelBadge } from "@/components/level-badge";
import { StreakPanel, StreakPill } from "@/components/streak";
import { Alert, buttonStyles, PageHeader, StatCard } from "@/components/ui";
import { buildAchievements, getPlayerProgress } from "@/lib/achievements";
import { requireUser } from "@/lib/auth";
import { equipCosmeticAction, setPetVariantAction } from "@/lib/actions/member";
import { getPet } from "@/lib/pets";
import {
  getEquippedCosmetics,
  getLeaderboard,
  getPointsHistory,
  getUser,
  getUserBanner,
  getUserFines,
  getUserItems,
  getUserStats,
} from "@/lib/queries";
import { getBannerTheme } from "@/lib/banners";
import { FINE_STATUS_LABELS, FINE_STATUS_STYLES } from "@/lib/fines";
import { KIND_LABELS } from "@/lib/cosmetics";
import { nextLevel } from "@/lib/tiers";
import { cn, formatDateShort, formatPoints, formatRupiah, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Profil Saya" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sessionUser = await requireUser();
  const { ok, error } = await searchParams;
  const user = getUser(sessionUser.id)!;
  const stats = getUserStats(user.id);
  const leaderboard = getLeaderboard();
  const rank = leaderboard.findIndex((row) => row.id === user.id) + 1;
  const pointsHistory = getPointsHistory(user.id, 20);
  const fines = getUserFines(user.id);
  const unpaidFines = fines.filter((fine) => fine.status === "unpaid");
  const items = getUserItems(user.id);
  const equipped = getEquippedCosmetics(user.id);
  const banner = getUserBanner(user.id);
  const background = equipped.background;
  const backgroundTheme = background ? getBannerTheme(background.payload) : null;
  const backgroundItems = items
    .filter((item) => item.kind === "background")
    .map((item) => ({
      id: item.id,
      name: item.name,
      payload: item.payload,
      rarity: item.rarity,
      equipped: item.equipped,
    }));
  const progress = getPlayerProgress(user.id);
  const achievements = buildAchievements(progress);
  const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length;
  const next = nextLevel(user.mmr);
  const winRate = stats.matches > 0 ? Math.round((stats.wins / stats.matches) * 100) : 0;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Akun kamu"
        title="Profil Saya"
        description="Atur identitas, caption, kosmetik yang dipakai, dan pantau poinmu."
        action={
          <Link href={`/players/${user.id}`} className={buttonStyles.dark}>
            Lihat profil publik <ArrowUpRight className="size-4" />
          </Link>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <section
        className={cn(
          "relative overflow-hidden rounded-[2rem] border border-white/10 p-6",
          background ? "min-h-[250px]" : "bg-gradient-to-br from-panel to-[#07100b]",
        )}
      >
        {background && (
          <BannerBackdrop theme={background.payload} photo={banner.photo} position={banner.position} />
        )}
        <div className="court-lines pointer-events-none absolute inset-0 opacity-20" />
        <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-neon/10 blur-3xl" />
        {backgroundTheme && (
          <div className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
            <span>{backgroundTheme.emoji}</span> {backgroundTheme.label}
          </div>
        )}
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <FramedAvatar
              name={user.name}
              color={user.avatar_color}
              size="lg"
              frameKey={equipped.frame?.payload}
              petKey={equipped.pet?.payload}
              petInteractive
              petName={equipped.pet?.name}
              petVariant={equipped.pet?.variant}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <LevelBadge mmr={user.mmr} />
                <StreakPill streak={progress.currentStreak} />
                <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-zinc-400">
                  Rank #{rank}
                </span>
                {user.role === "admin" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-neon/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-neon">
                    <ShieldCheck className="size-3" /> Admin
                  </span>
                )}
              </div>
              <h1 className="display mt-1 text-4xl leading-none text-white">{user.name}</h1>
              {equipped.title && (
                <TitleBadge title={equipped.title.payload} rarity={equipped.title.rarity} className="mt-2" />
              )}
              <p className="mt-1 text-sm italic text-zinc-400">“{user.caption || "Belum ada caption."}”</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Poin kamu</p>
              <p className="display text-4xl leading-none text-amber-300">{formatPoints(user.points)}</p>
            </div>
            <Link href="/rewards" className={buttonStyles.primary}>
              <Sparkles className="size-4" /> Toko item
            </Link>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="MMR" value={user.mmr} hint={next ? `${next.remaining} ke ${next.next.name}` : "Level tertinggi"} />
        <StatCard label="Match" value={stats.matches} hint={`${stats.wins} menang · ${stats.losses} kalah`} />
        <StatCard label="Win rate" value={`${winRate}%`} hint="Dari total match" />
        <StatCard label="Koleksi" value={items.length} hint={`${Object.keys(equipped).length} item terpasang`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="h-fit space-y-6 lg:sticky lg:top-24">
          <section className="surface p-6">
            <div className="mb-5 flex items-center gap-2">
              <Settings2 className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Edit profil</h2>
            </div>
            <ProfileForm user={user} />
            <div className="mt-5 rounded-xl border border-white/10 bg-black/20 p-3 text-[11px] text-zinc-500">
              <p className="font-semibold text-zinc-400">Email akun</p>
              <p className="mt-0.5">{user.email}</p>
              <p className="mt-1.5">Email dipakai untuk login dan tidak bisa diubah sendiri.</p>
            </div>
          </section>

          <section className="surface p-6">
            <div className="mb-4 flex items-center gap-2">
              <KeyRound className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Ganti password</h2>
            </div>
            <PasswordForm />
          </section>
        </div>

        <div className="space-y-6">
          <section className="surface p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Palette className="size-4 text-neon" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Banner studio</h2>
              </div>
              <span className="text-[10px] text-zinc-500">
                {backgroundItems.length > 0
                  ? `${backgroundItems.length} background dimiliki`
                  : "Belum punya background"}
              </span>
            </div>
            <BannerStudio items={backgroundItems} banner={banner} />
          </section>

          <section id="koleksi" className="surface scroll-mt-24 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="size-4 text-neon" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Koleksi cosmetics</h2>
              </div>
              <Link href="/rewards" className="text-[11px] font-bold text-neon hover:underline">
                Toko item
              </Link>
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-600">
              Klik <span className="text-zinc-400">Pakai</span> untuk mengganti jenis pet, atau klik thumbnail skin
              di bawah item pet untuk langsung memasang & menyimpan variannya tanpa tombol save.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(["frame", "title", "pet", "background"] as const).map((kind) => {
                const item = equipped[kind];
                return (
                  <div key={kind} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500">
                      {KIND_LABELS[kind]}
                    </p>
                    {item ? (
                      <>
                        <p className="mt-1.5 truncate text-[11px] font-bold text-white">{item.name}</p>
                        <div className="mt-1">
                          <RarityPill rarity={item.rarity} />
                        </div>
                        {kind === "pet" && (
                          <Link
                            href="#koleksi"
                            className="mt-1 inline-block text-[9px] font-bold text-neon hover:underline"
                          >
                            Ganti skin ↓
                          </Link>
                        )}
                      </>
                    ) : (
                      <p className="mt-1.5 text-[10px] leading-tight text-zinc-600">Belum dipasang</p>
                    )}
                  </div>
                );
              })}
            </div>

            {items.length > 0 ? (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {items.map((item) => {
                  const pet = item.kind === "pet" ? getPet(item.payload) : null;
                  const activeVariant = pet?.variants[item.variant];

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "flex flex-col gap-2 rounded-xl border p-2.5",
                        item.equipped ? "border-neon/25 bg-neon/[0.04]" : "border-white/5 bg-white/[0.03]",
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-black/30">
                          {item.kind === "frame" ? (
                            <FramedAvatar name={user.name} color={user.avatar_color} size="xs" frameKey={item.payload} />
                          ) : item.kind === "title" ? (
                            <span className="text-sm">✨</span>
                          ) : item.kind === "pet" ? (
                            <PetSprite pet={item.payload} size="sm" interactive variant={item.variant} />
                          ) : (
                            <span className="text-lg">{getBannerTheme(item.payload).emoji}</span>
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-bold text-white">
                            {item.name}
                            {item.equipped && activeVariant ? ` · ${activeVariant.name}` : ""}
                          </p>
                          <p className="text-[9px] text-zinc-500">{KIND_LABELS[item.kind]}</p>
                        </div>
                        <form action={equipCosmeticAction}>
                          <input type="hidden" name="itemId" value={item.id} />
                          <input type="hidden" name="redirectTo" value="/profile" />
                          <input type="hidden" name="equip" value={item.equipped ? "0" : "1"} />
                          <button
                            type="submit"
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide transition",
                              item.equipped
                                ? "bg-white/5 text-zinc-400 hover:bg-white/10"
                                : "bg-neon/10 text-neon ring-1 ring-neon/20 hover:bg-neon/15",
                            )}
                          >
                            {item.equipped ? "Lepas" : "Pakai"}
                          </button>
                        </form>
                      </div>

                      {pet && pet.variants.length > 0 && (
                        <div className="rounded-lg border border-white/5 bg-black/20 p-1.5">
                          <p className="px-1 pb-1 text-[8px] font-bold uppercase tracking-wide text-zinc-600">
                            Klik skin untuk langsung pakai
                          </p>
                          <form action={setPetVariantAction} className="flex flex-wrap items-center gap-1">
                            <input type="hidden" name="itemId" value={item.id} />
                            <input type="hidden" name="redirectTo" value="/profile" />
                            {pet.variants.map((variant, index) => (
                              <button
                                key={variant.name}
                                type="submit"
                                name="variant"
                                value={index}
                                title={variant.name}
                                aria-label={`Pakai skin ${variant.name}`}
                                className={cn(
                                  "rounded-full border p-1 transition",
                                  item.equipped && item.variant === index
                                    ? "border-neon bg-neon/15"
                                    : "border-white/10 bg-black/40 hover:border-white/30",
                                )}
                              >
                                <PetSprite pet={item.payload} variant={index} size="xs" />
                              </button>
                            ))}
                          </form>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-white/10 p-6 text-center">
                <p className="text-xs text-zinc-500">Koleksi masih kosong.</p>
                <Link href="/rewards" className={cn(buttonStyles.outline, "mt-3 text-xs")}>
                  <Sparkles className="size-3.5" /> Cari item pertama
                </Link>
              </div>
            )}
          </section>

          <section className="surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ReceiptText className="size-4 text-amber-300" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Denda sesi</h2>
              </div>
              <span className="text-[10px] text-zinc-500">
                {unpaidFines.length > 0
                  ? `${unpaidFines.length} belum lunas · ${formatRupiah(
                      unpaidFines.reduce((sum, fine) => sum + fine.amount, 0),
                    )}`
                  : "Tidak ada tunggakan"}
              </span>
            </div>
            {fines.length > 0 ? (
              <div className="mt-4 space-y-2">
                {fines.map((fine) => (
                  <div
                    key={fine.id}
                    className="flex flex-wrap items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">{fine.session_title}</p>
                      <p className="text-[10px] text-zinc-500">
                        {fine.session_date ? formatDateShort(fine.session_date) : ""} · {formatRupiah(fine.amount)}
                      </p>
                    </div>
                    <span className={cn("rounded-full border px-2 py-0.5 text-[9px] font-bold", FINE_STATUS_STYLES[fine.status])}>
                      {FINE_STATUS_LABELS[fine.status]}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-zinc-600">
                Tidak ada denda. Rajin hadir setelah join ya!
              </p>
            )}
          </section>

          <section className="surface p-5">
            <div className="flex items-center gap-2">
              <History className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Riwayat poin</h2>
            </div>
            {pointsHistory.length > 0 ? (
              <div className="mt-4 divide-y divide-white/5">
                {pointsHistory.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-3 py-2.5">
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-lg",
                        entry.amount >= 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400",
                      )}
                    >
                      {entry.amount >= 0 ? <Trophy className="size-3.5" /> : <Gift className="size-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-zinc-200">{entry.description}</p>
                      <p className="text-[10px] text-zinc-600">{timeAgo(entry.created_at)}</p>
                    </div>
                    <span
                      className={cn(
                        "font-mono text-xs font-bold",
                        entry.amount >= 0 ? "text-emerald-400" : "text-rose-400",
                      )}
                    >
                      {entry.amount >= 0 ? "+" : ""}
                      {formatPoints(entry.amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-zinc-600">
                Belum ada transaksi poin. Join sesi main untuk mulai mengumpulkan poin.
              </p>
            )}
          </section>

          <div className="surface-soft flex items-center justify-between p-4">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <CalendarDays className="size-4 text-neon" /> Lihat jadwal main berikutnya
            </div>
            <Link href="/sessions" className={buttonStyles.subtle}>
              Jadwal <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <section className="surface p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-2">
            <Award className="size-4 text-amber-300" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Achievements</h2>
            <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              {unlockedCount}/{achievements.length}
            </span>
          </div>
          <p className="text-[11px] text-zinc-500">
            Hadir rutin, menang, upset, partner baru, dan progress MMR membuka achievement otomatis.
          </p>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-[0.34fr_0.66fr]">
          <StreakPanel current={progress.currentStreak} best={progress.bestStreak} />
          <AchievementsGrid
            achievements={achievements}
            className="sm:grid-cols-2 lg:grid-cols-3"
          />
        </div>
      </section>
    </div>
  );
}
