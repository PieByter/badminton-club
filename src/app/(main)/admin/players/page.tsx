import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Coins, Save, Search, ShieldCheck, UserCheck, Users } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { LevelBadge } from "@/components/level-badge";
import { Alert, buttonStyles, PageHeader } from "@/components/ui";
import { adjustPointsAction, updateUserGenderAction } from "@/lib/actions/admin";
import { getAllUsers, getLeaderboard } from "@/lib/queries";
import { GENDER_LABELS } from "@/lib/team-format";
import { cn, formatDateShort, formatPoints, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelola Anggota" };

const STATUS_STYLES: Record<string, string> = {
  approved: "bg-emerald-500/15 text-emerald-300",
  pending: "bg-amber-500/15 text-amber-300",
  rejected: "bg-rose-500/15 text-rose-300",
  suspended: "bg-white/5 text-zinc-400",
};

export default async function AdminPlayersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; q?: string }>;
}) {
  const { ok, error, q } = await searchParams;
  const users = getAllUsers();
  const leaderboard = getLeaderboard();
  const rankMap = new Map(leaderboard.map((player, index) => [player.id, index + 1]));
  const query = (q ?? "").trim().toLowerCase();
  const filtered = query
    ? users.filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(query))
    : users;
  const approved = users.filter((user) => user.status === "approved");

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Admin"
        title="Kelola Anggota"
        description="Pantau status anggota, ranking, poin, dan sesuaikan poin untuk bonus atau koreksi."
        action={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Anggota aktif</p>
            <p className="display text-3xl leading-none text-white">{approved.length}/{users.length}</p>
          </div>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
        <section className="surface h-fit p-5 lg:sticky lg:top-24">
          <div className="mb-4 flex items-center gap-2">
            <Coins className="size-4 text-amber-300" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Sesuaikan poin</h2>
          </div>
          <form action={adjustPointsAction} className="space-y-3">
            <input type="hidden" name="redirectTo" value="/admin/players" />
            <div>
              <label htmlFor="userId" className="label">Anggota</label>
              <select id="userId" name="userId" required className="field text-xs">
                <option value="">Pilih anggota...</option>
                {approved.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} — {formatPoints(user.points)} poin
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="amount" className="label">Jumlah poin (+ / −)</label>
              <input id="amount" name="amount" type="number" required placeholder="Contoh: 50 atau -25" className="field" />
            </div>
            <div>
              <label htmlFor="reason" className="label">Alasan</label>
              <input id="reason" name="reason" required minLength={3} placeholder="Bonus event / koreksi" className="field" />
            </div>
            <p className="text-[10px] leading-relaxed text-zinc-600">
              Poin negatif akan gagal jika saldo anggota tidak cukup. Semua perubahan tercatat di riwayat poin.
            </p>
            <button type="submit" className={`${buttonStyles.primary} w-full`}>
              Simpan penyesuaian
            </button>
          </form>

          <Link href="/admin/approvals" className={cn(buttonStyles.dark, "mt-4 w-full text-xs")}>
            <UserCheck className="size-3.5" /> Buka approval anggota
          </Link>
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Daftar anggota</h2>
            </div>
            <form className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
              <input
                name="q"
                defaultValue={q ?? ""}
                placeholder="Cari nama / email..."
                className="field py-2 pl-10 pr-14 text-xs"
              />
              <button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold text-white hover:bg-white/15"
              >
                Cari
              </button>
            </form>
          </div>

          <div className="surface overflow-hidden">
            <div className="hidden grid-cols-[minmax(0,1fr)_6rem_7.5rem_5rem_5rem_4rem] gap-3 border-b border-white/10 bg-white/[0.02] px-4 py-2.5 text-[9px] font-bold uppercase tracking-wider text-zinc-500 sm:grid">
              <span>Anggota</span>
              <span>Status</span>
              <span>Gender</span>
              <span className="text-right">MMR</span>
              <span className="text-right">Poin</span>
              <span className="text-right">Rank</span>
            </div>

            {filtered.length > 0 ? (
              <div className="divide-y divide-white/5">
                {filtered.map((user) => (
                  <div key={user.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_6rem_7.5rem_5rem_5rem_4rem]">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar name={user.name} color={user.avatar_color} size="sm" />
                      <div className="min-w-0">
                        <Link href={`/players/${user.id}`} className="group flex items-center gap-1">
                          <p className="truncate text-xs font-bold text-white group-hover:text-neon">{user.name}</p>
                          <ArrowUpRight className="size-3 shrink-0 text-zinc-600 group-hover:text-neon" />
                        </Link>
                        <p className="truncate text-[10px] text-zinc-500">{user.email}</p>
                        <p className="text-[9px] text-zinc-600">
                          {user.status === "approved" ? `Sejak ${formatDateShort(user.created_at.slice(0, 10))}` : timeAgo(user.created_at)}
                        </p>
                      </div>
                    </div>
                    <span className={cn("hidden w-fit rounded-full px-2 py-0.5 text-[9px] font-bold uppercase sm:block", STATUS_STYLES[user.status])}>
                      {user.status}
                    </span>
                    <form action={updateUserGenderAction} className="hidden items-center gap-1 sm:flex">
                      <input type="hidden" name="userId" value={user.id} />
                      <select
                        name="gender"
                        defaultValue={user.gender}
                        aria-label={`Gender ${user.name}`}
                        title={`Gender ${user.name}: ${GENDER_LABELS[user.gender] ?? user.gender}`}
                        className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/30 px-1.5 py-1 text-[10px] text-zinc-300 outline-none transition focus:border-neon/40"
                      >
                        <option value="male">Putra</option>
                        <option value="female">Putri</option>
                        <option value="unknown">—</option>
                      </select>
                      <button
                        type="submit"
                        title="Simpan gender"
                        className="grid size-6 shrink-0 place-items-center rounded-md bg-white/5 text-zinc-400 transition hover:bg-neon/10 hover:text-neon"
                      >
                        <Save className="size-3" />
                      </button>
                    </form>
                    <div className="text-right">
                      <p className="font-mono text-xs font-bold text-white">{user.mmr}</p>
                      <div className="mt-0.5 hidden justify-end sm:flex">
                        <LevelBadge mmr={user.mmr} />
                      </div>
                    </div>
                    <p className="hidden text-right font-mono text-xs text-amber-300 sm:block">{formatPoints(user.points)}</p>
                    <p className="hidden text-right text-xs text-zinc-400 sm:block">
                      {rankMap.has(user.id) ? `#${rankMap.get(user.id)}` : "—"}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="p-8 text-center text-xs text-zinc-600">
                {query ? `Tidak ada anggota dengan kata kunci “${q}”.` : "Belum ada anggota."}
              </p>
            )}
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-zinc-600">
            <ShieldCheck className="size-3.5" /> Poin dan MMR diperbarui otomatis oleh sistem saat match dicatat.
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-600">
            Atur gender putra/putri agar fitur randomize tim bisa menghitung kuota ganda putra, ganda putri, dan ganda campuran.
          </p>
        </section>
      </div>
    </div>
  );
}
