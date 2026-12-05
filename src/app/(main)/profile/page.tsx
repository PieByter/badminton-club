import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Gift,
  History,
  KeyRound,
  Settings2,
  ShieldCheck,
  Ticket,
  Trophy,
  XCircle,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { PasswordForm } from "@/components/password-form";
import { ProfileForm } from "@/components/profile-form";
import { TierBadge } from "@/components/tier-badge";
import { Alert, buttonStyles, PageHeader, StatCard } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { cancelRedemptionAction } from "@/lib/actions/member";
import {
  getLeaderboard,
  getMyTournamentCount,
  getPointsHistory,
  getUser,
  getUserRedemptions,
  getUserStats,
} from "@/lib/queries";
import { nextTier } from "@/lib/tiers";
import { cn, formatPoints, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Profil Saya" };

const REDEMPTION_STATUS: Record<string, { label: string; className: string }> = {
  pending: { label: "Menunggu", className: "bg-amber-500/15 text-amber-300" },
  approved: { label: "Disetujui", className: "bg-sky-500/15 text-sky-300" },
  fulfilled: { label: "Selesai", className: "bg-emerald-500/15 text-emerald-300" },
  rejected: { label: "Ditolak", className: "bg-rose-500/15 text-rose-300" },
  cancelled: { label: "Dibatalkan", className: "bg-white/5 text-zinc-400" },
};

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sessionUser = await requireUser();
  const { ok, error } = await searchParams;
  const user = getUser(sessionUser.id)!;
  const stats = getUserStats(user.id);
  const matches = getLeaderboard();
  const rank = matches.findIndex((row) => row.id === user.id) + 1;
  const tournamentCount = getMyTournamentCount(user.id);
  const redemptions = getUserRedemptions(user.id);
  const pointsHistory = getPointsHistory(user.id, 20);
  const next = nextTier(user.mmr);
  const winRate = stats.matches > 0 ? Math.round((stats.wins / stats.matches) * 100) : 0;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Akun kamu"
        title="Profil Saya"
        description="Atur identitas, caption, dan pantau poin serta reward yang sudah kamu tukar."
        action={
          <Link href={`/players/${user.id}`} className={buttonStyles.dark}>
            Lihat profil publik <ArrowUpRight className="size-4" />
          </Link>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-panel to-[#07100b] p-6">
        <div className="court-lines pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} color={user.avatar_color} size="lg" ring />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <TierBadge mmr={user.mmr} />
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
              <p className="mt-1 text-sm italic text-zinc-400">“{user.caption || "Belum ada caption."}”</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Poin kamu</p>
              <p className="display text-4xl leading-none text-amber-300">{formatPoints(user.points)}</p>
            </div>
            <Link href="/rewards" className={buttonStyles.primary}>
              <Gift className="size-4" /> Tukar
            </Link>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="MMR" value={user.mmr} hint={next ? `${next.remaining} ke ${next.next.name}` : "Tier maksimal"} />
        <StatCard label="Match" value={stats.matches} hint={`${stats.wins} menang · ${stats.losses} kalah`} />
        <StatCard label="Win rate" value={`${winRate}%`} hint="Dari total match" />
        <StatCard label="Turnamen" value={tournamentCount} hint="Total diikuti" />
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
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ticket className="size-4 text-amber-300" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Redeem saya</h2>
              </div>
              <Link href="/rewards" className="text-[11px] font-bold text-neon hover:underline">
                Katalog reward
              </Link>
            </div>

            {redemptions.length > 0 ? (
              <div className="mt-4 space-y-2">
                {redemptions.map((redemption) => {
                  const status = REDEMPTION_STATUS[redemption.status] ?? REDEMPTION_STATUS.pending;
                  return (
                    <div
                      key={redemption.id}
                      className="flex flex-wrap items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3"
                    >
                      <span className="grid size-10 place-items-center rounded-xl bg-white/5 text-xl">
                        {redemption.reward_emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-white">{redemption.reward_name}</p>
                        <p className="text-[10px] text-zinc-500">
                          {formatPoints(redemption.cost_points)} poin · {timeAgo(redemption.created_at)}
                        </p>
                      </div>
                      <span className={cn("rounded-full px-2 py-1 text-[10px] font-bold uppercase", status.className)}>
                        {status.label}
                      </span>
                      {redemption.status === "pending" && (
                        <form action={cancelRedemptionAction}>
                          <input type="hidden" name="redemptionId" value={redemption.id} />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                            title="Batalkan redeem"
                          >
                            <XCircle className="size-3.5" /> Batalkan
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-zinc-600">
                Belum ada redeem. Kumpulkan poin dan tukar dengan gear di katalog.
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
    </div>
  );
}
