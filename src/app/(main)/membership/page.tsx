import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  CreditCard,
  Landmark,
  LogIn,
  QrCode,
  Sparkles,
  Wallet,
} from "lucide-react";
import { Alert, buttonStyles, PageHeader } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { requestMembershipAction } from "@/lib/actions/member";
import { getActiveMembership, getMembershipPlans, getPendingMembership, getUserPayments } from "@/lib/queries";
import { cn, formatDateShort, formatRupiah, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Membership" };

const PAYMENT_STATUS: Record<string, { label: string; className: string }> = {
  pending: { label: "Menunggu verifikasi", className: "bg-amber-500/15 text-amber-300" },
  paid: { label: "Lunas", className: "bg-emerald-500/15 text-emerald-300" },
  rejected: { label: "Ditolak", className: "bg-rose-500/15 text-rose-300" },
  refunded: { label: "Refund", className: "bg-white/5 text-zinc-400" },
};

const METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  transfer: "Transfer bank",
  qris: "QRIS",
};

export default async function MembershipPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const user = await getCurrentUser();
  const plans = getMembershipPlans();
  const active = user ? getActiveMembership(user.id) : null;
  const pending = user ? getPendingMembership(user.id) : null;
  const payments = user ? getUserPayments(user.id) : [];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Club membership"
        title="Membership"
        description="Pilih paket membership klub. Benefit aktif otomatis setelah pembayaran diverifikasi admin."
        action={
          active ? (
            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Paket aktif</p>
              <p className="display text-2xl leading-none text-amber-300">{active.plan_name}</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Member baru?</p>
              <p className="text-xs font-semibold text-white">Basic otomatis setelah approval</p>
            </div>
          )
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      {user && (
        <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative overflow-hidden rounded-3xl border border-amber-400/25 bg-gradient-to-br from-amber-400/[0.08] via-panel to-panel p-6">
            <div className="court-lines pointer-events-none absolute inset-0 opacity-30" />
            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">Digital membership card</p>
                <div className="mt-3 flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl border border-white/10 bg-black/30 text-2xl">
                    {active?.plan_emoji ?? "🎖️"}
                  </span>
                  <div>
                    <h2 className="display text-3xl leading-none text-white">{active?.plan_name ?? "Belum aktif"}</h2>
                    <p className="mt-1 text-xs text-zinc-400">{user.name}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck className="size-3.5 text-emerald-300" /> Status: {active ? "Aktif" : "Belum ada"}
                  </span>
                  {active?.ends_at && (
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock className="size-3.5 text-amber-300" /> Valid s/d{" "}
                      {formatDateShort(active.ends_at.slice(0, 10))}
                    </span>
                  )}
                </div>
              </div>
              <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                {active?.plan_badge ?? "MEMBER"}
              </span>
            </div>

            {active && (
              <div className="relative mt-4 flex flex-wrap gap-2">
                {active.benefits.split("\n").map((benefit) => (
                  <span
                    key={benefit}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-zinc-300"
                  >
                    <Check className="size-3 text-emerald-300" /> {benefit}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="surface p-5">
            <div className="flex items-center gap-2">
              <Wallet className="size-4 text-amber-300" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Pembayaran saya</h2>
            </div>

            {pending && (
              <div className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-[11px] leading-relaxed text-amber-200/80">
                Pengajuan <span className="font-bold">{pending.plan_name}</span> sedang menunggu verifikasi admin.
                Invoice aktif setelah pembayaran dicek.
              </div>
            )}

            {payments.length > 0 ? (
              <div className="mt-3 divide-y divide-white/5">
                {payments.slice(0, 5).map((payment) => {
                  const status = PAYMENT_STATUS[payment.status] ?? PAYMENT_STATUS.pending;
                  return (
                    <div key={payment.id} className="flex flex-wrap items-center gap-2 py-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-white">
                          {payment.plan_name ?? "Membership"} · {formatRupiah(payment.amount)}
                        </p>
                        <p className="text-[10px] text-zinc-500">
                          {payment.invoice_no} · {METHOD_LABELS[payment.method]} · {timeAgo(payment.created_at)}
                        </p>
                      </div>
                      <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold uppercase", status.className)}>
                        {status.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-7 text-center text-xs text-zinc-600">
                Belum ada riwayat pembayaran membership.
              </p>
            )}

            <div className="mt-4 rounded-xl border border-white/5 bg-black/20 p-3 text-[10px] leading-relaxed text-zinc-500">
              <p className="mb-1 inline-flex items-center gap-1.5 font-bold text-zinc-400">
                <Landmark className="size-3.5" /> Cara bayar
              </p>
              Transfer ke <span className="text-zinc-300">BCA 1234567890</span> a.n. Smash Club, atau bayar cash/QRIS
              di venue. Admin memverifikasi manual dari halaman membership.
            </div>
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-neon">Pilih paket</p>
            <h2 className="display text-3xl leading-none text-white">Membership plans</h2>
          </div>
          <p className="text-xs text-zinc-500">Semua paket termasuk akses jadwal, ranking, dan cosmetic shop.</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => {
            const isActive = active?.plan_id === plan.id;
            const isPending = pending?.plan_id === plan.id;
            const isBasic = plan.price === 0;
            const highlight = plan.name === "Club";
            return (
              <div
                key={plan.id}
                className={cn(
                  "relative flex flex-col overflow-hidden rounded-3xl border p-5",
                  isActive
                    ? "border-amber-400/40 bg-amber-400/[0.07]"
                    : highlight
                      ? "border-neon/30 bg-neon/[0.04]"
                      : "border-white/10 bg-panel/80",
                )}
              >
                {highlight && !isActive && (
                  <span className="absolute right-4 top-4 rounded-full bg-neon px-2 py-0.5 text-[9px] font-extrabold uppercase text-[#07110a]">
                    Populer
                  </span>
                )}
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl border border-white/10 bg-black/30 text-2xl">
                    {plan.emoji}
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">{plan.badge}</p>
                    <h3 className="display text-3xl leading-none text-white">{plan.name}</h3>
                  </div>
                </div>

                <div className="mt-4 flex items-end gap-1">
                  <span className="display text-4xl leading-none text-white">
                    {isBasic ? "Gratis" : formatRupiah(plan.price)}
                  </span>
                  {!isBasic && <span className="pb-0.5 text-[10px] text-zinc-500">/ {plan.duration_days} hari</span>}
                </div>
                <p className="mt-1 text-[10px] text-zinc-500">
                  {plan.member_count ?? 0} member aktif
                </p>

                <ul className="mt-4 flex-1 space-y-2">
                  {plan.benefits.split("\n").map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2 text-xs text-zinc-400">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-300" /> {benefit}
                    </li>
                  ))}
                </ul>

                <div className="mt-5">
                  {!user ? (
                    <Link href="/login?next=/membership" className={cn(buttonStyles.dark, "w-full")}>
                      <LogIn className="size-4" /> Masuk untuk memilih
                    </Link>
                  ) : isActive ? (
                    <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2.5 text-xs font-bold text-emerald-300">
                      <BadgeCheck className="size-4" /> Paket aktif
                    </div>
                  ) : isPending ? (
                    <div className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/20 bg-amber-400/10 px-3 py-2.5 text-xs font-bold text-amber-300">
                      <CreditCard className="size-4" /> Menunggu verifikasi
                    </div>
                  ) : isBasic ? (
                    <div className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-zinc-500">
                      Termasuk otomatis
                    </div>
                  ) : (
                    <form action={requestMembershipAction} className="space-y-2">
                      <input type="hidden" name="planId" value={plan.id} />
                      <select name="method" className="field text-xs" defaultValue="transfer">
                        <option value="transfer">Transfer bank</option>
                        <option value="qris">QRIS</option>
                        <option value="cash">Cash di venue</option>
                      </select>
                      <input
                        name="note"
                        maxLength={200}
                        placeholder="Catatan / ref transfer (opsional)"
                        className="field text-xs"
                      />
                      <button type="submit" className={cn(highlight ? buttonStyles.primary : buttonStyles.dark, "w-full")}>
                        <Sparkles className="size-4" /> Ajukan {plan.name}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="surface-soft p-5">
          <Landmark className="size-5 text-neon" />
          <p className="mt-3 text-xs font-bold text-white">Transfer bank</p>
          <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
            BCA 1234567890 a.n. Smash Club. Cantumkan invoice di berita transfer.
          </p>
        </div>
        <div className="surface-soft p-5">
          <QrCode className="size-5 text-neon" />
          <p className="mt-3 text-xs font-bold text-white">QRIS / cash</p>
          <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
            Bayar langsung di venue ke admin. Tunjukkan invoice dan minta verifikasi.
          </p>
        </div>
        <div className="surface-soft p-5">
          <ArrowRight className="size-5 text-neon" />
          <p className="mt-3 text-xs font-bold text-white">Aktivasi</p>
          <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
            Admin memverifikasi pembayaran, membership langsung aktif dan validitasnya dihitung otomatis.
          </p>
        </div>
      </section>
    </div>
  );
}
