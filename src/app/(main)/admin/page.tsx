import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarPlus,
  Check,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { MatchRow } from "@/components/match-card";
import { buttonStyles, EmptyState, PageHeader, StatCard } from "@/components/ui";
import { approveUserAction, rejectUserAction } from "@/lib/actions/admin";
import {
  getAdminOverview,
  getAllRedemptions,
  getPendingUsers,
  getRecentMatches,
  getTournaments,
  getUpcomingSessions,
} from "@/lib/queries";
import { formatDateShort, formatTime, relativeDay, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin Dashboard" };

export default async function AdminDashboardPage() {
  const overview = getAdminOverview();
  const pending = getPendingUsers();
  const sessions = getUpcomingSessions(4);
  const recentMatches = getRecentMatches(4);
  const purchases = getAllRedemptions().slice(0, 4);
  const tournaments = getTournaments().filter((tournament) => tournament.status !== "completed");

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Admin"
        title="Dashboard"
        description="Ringkasan operasional klub: approval anggota, sesi, hasil match, dan redeem."
        action={
          <Link href="/admin/sessions" className={buttonStyles.primary}>
            <CalendarPlus className="size-4" /> Buat sesi baru
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Pending approval" value={overview.pending_users} icon={<UserCheck className="size-4" />} />
        <StatCard label="Anggota" value={overview.members} icon={<Users className="size-4" />} />
        <StatCard label="Sesi aktif" value={overview.upcoming_sessions} icon={<CalendarPlus className="size-4" />} />
        <StatCard label="Match bulan ini" value={overview.matches_this_month} icon={<LayoutDashboard className="size-4" />} />
        <StatCard label="Pembayaran pending" value={overview.pending_payments} icon={<CreditCard className="size-4" />} />
        <StatCard label="Turnamen aktif" value={overview.active_tournaments} icon={<Trophy className="size-4" />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Menunggu approval</h2>
            </div>
            <Link href="/admin/approvals" className="text-[11px] font-bold text-neon hover:underline">
              Lihat semua
            </Link>
          </div>

          {pending.length > 0 ? (
            <div className="mt-4 space-y-2">
              {pending.slice(0, 4).map((user) => (
                <div key={user.id} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <Avatar name={user.name} color={user.avatar_color} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-white">{user.name}</p>
                    <p className="truncate text-[10px] text-zinc-500">{user.email} · {timeAgo(user.created_at)}</p>
                  </div>
                  <form action={approveUserAction}>
                    <input type="hidden" name="userId" value={user.id} />
                    <button
                      type="submit"
                      className="grid size-8 place-items-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-300 transition hover:bg-emerald-500/20"
                      title="Approve"
                    >
                      <Check className="size-4" />
                    </button>
                  </form>
                  <form action={rejectUserAction}>
                    <input type="hidden" name="userId" value={user.id} />
                    <button
                      type="submit"
                      className="grid size-8 place-items-center rounded-lg border border-rose-500/20 bg-rose-500/10 text-rose-300 transition hover:bg-rose-500/20"
                      title="Tolak"
                    >
                      <X className="size-4" />
                    </button>
                  </form>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-white/10 p-6 text-xs text-zinc-500">
              <Check className="size-4 text-emerald-400" /> Semua pendaftaran sudah diproses.
            </div>
          )}
        </section>

        <section className="surface p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="size-4 text-amber-300" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Pembelian terbaru</h2>
            </div>
            <Link href="/admin/redemptions" className="text-[11px] font-bold text-neon hover:underline">
              Lihat semua
            </Link>
          </div>

          {purchases.length > 0 ? (
            <div className="mt-4 space-y-2">
              {purchases.map((purchase) => (
                <Link
                  key={purchase.id}
                  href="/admin/redemptions"
                  className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3 transition hover:border-amber-400/20"
                >
                  <span className="grid size-9 place-items-center rounded-lg bg-white/5 text-lg">
                    {purchase.reward_kind === "pet" ? purchase.reward_payload : purchase.reward_kind === "title" ? "✨" : "🖼️"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-white">{purchase.reward_name}</p>
                    <p className="text-[10px] text-zinc-500">
                      {purchase.user_name} · {purchase.cost_points} poin
                    </p>
                  </div>
                  <ChevronRight className="size-4 text-zinc-600" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-white/10 p-6 text-xs text-zinc-500">
              <Check className="size-4 text-emerald-400" /> Belum ada pembelian item.
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link href="/admin/tournaments" className={buttonStyles.dark}>
              <Trophy className="size-3.5" /> Turnamen
            </Link>
            <Link href="/admin/rewards" className={buttonStyles.dark}>
              <Sparkles className="size-3.5" /> Cosmetics
            </Link>
          </div>
        </section>
      </div>

      <section className="surface p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarPlus className="size-4 text-neon" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Sesi mendatang</h2>
          </div>
          <Link href="/admin/sessions" className="text-[11px] font-bold text-neon hover:underline">
            Kelola sesi
          </Link>
        </div>

        {sessions.length > 0 ? (
          <div className="mt-4 divide-y divide-white/5">
            {sessions.map((session) => (
              <Link
                key={session.id}
                href={`/admin/sessions/${session.id}`}
                className="flex items-center gap-3 py-3 transition hover:bg-white/[0.02]"
              >
                <div className="grid w-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] py-1.5">
                  <span className="display text-lg leading-none text-white">{session.date.slice(8, 10)}</span>
                  <span className="text-[8px] font-bold text-neon">{formatDateShort(session.date).split(" ")[1]?.toUpperCase()}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white">{session.title}</p>
                  <p className="text-[10px] text-zinc-500">
                    {relativeDay(session.date)} · {formatTime(session.start_time)}–{formatTime(session.end_time)} ·{" "}
                    {session.venue}
                  </p>
                </div>
                <span className="text-xs text-zinc-400">{session.joinedCount}/{session.capacity}</span>
                <ChevronRight className="size-4 text-zinc-600" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState icon={<CalendarPlus className="size-5" />} title="Belum ada sesi mendatang" description="Buat sesi pertama dari menu Sesi." />
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="surface p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Match terbaru</h2>
            </div>
            <Link href="/leaderboard" className="text-[11px] font-bold text-neon hover:underline">
              Ranking
            </Link>
          </div>
          {recentMatches.length > 0 ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {recentMatches.map((match) => (
                <MatchRow key={match.id} match={match} compact />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-white/10 py-7 text-center text-xs text-zinc-600">
              Belum ada hasil match.
            </p>
          )}
        </section>

        <section className="surface-soft p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Turnamen aktif</h2>
          {tournaments.length > 0 ? (
            <div className="mt-3 space-y-2">
              {tournaments.slice(0, 3).map((tournament) => (
                <Link
                  key={tournament.id}
                  href={`/admin/tournaments/${tournament.id}`}
                  className="block rounded-xl border border-white/5 bg-white/[0.03] p-3 transition hover:border-neon/20"
                >
                  <p className="truncate text-xs font-bold text-white">{tournament.name}</p>
                  <p className="mt-0.5 text-[10px] text-zinc-500">
                    {tournament.status} · {tournament.participant_count}/{tournament.max_participants} peserta
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-zinc-600">Tidak ada turnamen aktif.</p>
          )}
        </section>
      </div>
    </div>
  );
}
