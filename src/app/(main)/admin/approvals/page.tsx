import type { Metadata } from "next";
import { Check, Clock, RotateCcw, ShieldCheck, UserCheck, X } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { Alert, buttonStyles, EmptyState, PageHeader } from "@/components/ui";
import { approveUserAction, reactivateUserAction, rejectUserAction } from "@/lib/actions/admin";
import { getAllUsers, getPendingUsers } from "@/lib/queries";
import { timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Approval Anggota" };

export default async function ApprovalsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const pending = getPendingUsers();
  const rejected = getAllUsers().filter((user) => user.status === "rejected");

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Admin"
        title="Approval Anggota"
        description="Calon anggota mendaftar dengan email & password, lalu menunggu persetujuan admin sebelum bisa masuk."
        action={
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Menunggu</p>
            <p className="display text-3xl leading-none text-amber-300">{pending.length}</p>
          </div>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      {pending.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {pending.map((user) => (
            <div key={user.id} className="surface p-5">
              <div className="flex items-start gap-4">
                <Avatar name={user.name} color={user.avatar_color} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">Pending review</p>
                  <h2 className="truncate text-lg font-bold text-white">{user.name}</h2>
                  <p className="truncate text-xs text-zinc-400">{user.email}</p>
                  <p className="mt-2 inline-flex items-center gap-1 text-[10px] text-zinc-500">
                    <Clock className="size-3" /> Mendaftar {timeAgo(user.created_at)}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-white/5 bg-black/20 p-3 text-[11px] leading-relaxed text-zinc-500">
                Pastikan data anggota valid sebelum approve. Setelah approve, anggota bisa login dan join sesi.
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <form action={approveUserAction}>
                  <input type="hidden" name="userId" value={user.id} />
                  <button type="submit" className={`${buttonStyles.primary} w-full`}>
                    <Check className="size-4" /> Approve
                  </button>
                </form>
                <form action={rejectUserAction}>
                  <input type="hidden" name="userId" value={user.id} />
                  <button type="submit" className={`${buttonStyles.danger} w-full`}>
                    <X className="size-4" /> Tolak
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<UserCheck className="size-5" />}
          title="Tidak ada pendaftaran baru"
          description="Semua pengajuan anggota sudah diproses."
        />
      )}

      <section className="surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-neon" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Riwayat penolakan</h2>
          </div>
          <p className="text-[11px] text-zinc-500">{rejected.length} akun ditolak</p>
        </div>

        {rejected.length > 0 ? (
          <div className="mt-4 divide-y divide-white/5">
            {rejected.map((user) => (
              <div key={user.id} className="flex items-center gap-3 py-3">
                <Avatar name={user.name} color={user.avatar_color} size="sm" className="opacity-50" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-zinc-300">{user.name}</p>
                  <p className="truncate text-[10px] text-zinc-600">{user.email}</p>
                </div>
                <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[9px] font-bold uppercase text-rose-300">
                  Rejected
                </span>
                <form action={reactivateUserAction}>
                  <input type="hidden" name="userId" value={user.id} />
                  <button type="submit" className={buttonStyles.subtle} title="Aktifkan kembali">
                    <RotateCcw className="size-3.5" /> Aktifkan
                  </button>
                </form>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 py-6 text-center text-xs text-zinc-600">Belum ada akun yang ditolak.</p>
        )}
      </section>
    </div>
  );
}
