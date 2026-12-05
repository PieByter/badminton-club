import type { Metadata } from "next";
import { BadgeCheck, Check, Clock, CreditCard, Crown, Landmark, ShieldCheck, Users, X } from "lucide-react";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Alert, buttonStyles, EmptyState, PageHeader } from "@/components/ui";
import { verifyPaymentAction } from "@/lib/actions/admin";
import { getAllPayments, getMembershipList, getMembershipPlans, getPendingPayments } from "@/lib/queries";
import { cn, formatDateShort, formatRupiah, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Membership & Pembayaran" };

const PAYMENT_STATUS: Record<string, { label: string; className: string }> = {
  pending: { label: "Menunggu", className: "bg-amber-500/15 text-amber-300" },
  paid: { label: "Lunas", className: "bg-emerald-500/15 text-emerald-300" },
  rejected: { label: "Ditolak", className: "bg-rose-500/15 text-rose-300" },
  refunded: { label: "Refund", className: "bg-white/5 text-zinc-400" },
};

const METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  transfer: "Transfer bank",
  qris: "QRIS",
};

const MEMBERSHIP_STATUS: Record<string, string> = {
  active: "bg-emerald-500/15 text-emerald-300",
  pending: "bg-amber-500/15 text-amber-300",
  expired: "bg-white/5 text-zinc-400",
  cancelled: "bg-rose-500/15 text-rose-300",
};

export default async function AdminMembershipsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const plans = getMembershipPlans(true);
  const pending = getPendingPayments();
  const memberships = getMembershipList();
  const payments = getAllPayments(20);
  const activeCount = memberships.filter((membership) => membership.status === "active").length;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Admin"
        title="Membership & Pembayaran"
        description="Verifikasi pembayaran membership, pantau masa aktif, dan lihat riwayat transaksi."
        action={
          <div className="flex gap-2">
            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Pending</p>
              <p className="display text-3xl leading-none text-amber-300">{pending.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Aktif</p>
              <p className="display text-3xl leading-none text-white">{activeCount}</p>
            </div>
          </div>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <section>
        <div className="mb-3 flex items-center gap-2">
          <Clock className="size-4 text-amber-300" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Menunggu verifikasi</h2>
        </div>

        {pending.length > 0 ? (
          <div className="space-y-3">
            {pending.map((payment) => (
              <div key={payment.id} className="surface p-4">
                <div className="flex flex-wrap items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-black/30 text-neon">
                    <CreditCard className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-white">{payment.user_name}</p>
                      <span className="rounded-full bg-neon/10 px-2 py-0.5 text-[9px] font-bold uppercase text-neon">
                        {payment.plan_name ?? "Membership"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-zinc-500">
                      {payment.invoice_no} · {formatRupiah(payment.amount)} · {METHOD_LABELS[payment.method]} ·{" "}
                      {timeAgo(payment.created_at)}
                    </p>
                    {payment.note && (
                      <p className="mt-1 rounded-lg border border-white/5 bg-black/20 px-2 py-1 text-[10px] italic text-zinc-400">
                        “{payment.note}”
                      </p>
                    )}
                  </div>
                  <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold uppercase", PAYMENT_STATUS.pending.className)}>
                    {PAYMENT_STATUS.pending.label}
                  </span>
                </div>

                <form action={verifyPaymentAction} className="mt-3 flex flex-wrap items-end gap-2 border-t border-white/5 pt-3">
                  <input type="hidden" name="paymentId" value={payment.id} />
                  <div className="min-w-0 flex-1">
                    <label htmlFor={`note-${payment.id}`} className="label">
                      Catatan admin (opsional)
                    </label>
                    <input
                      id={`note-${payment.id}`}
                      name="adminNote"
                      placeholder="Contoh: transfer diterima 12 Des, ref 778812"
                      className="field text-xs"
                    />
                  </div>
                  <ConfirmSubmit
                    name="action"
                    value="verify"
                    message={`Verifikasi pembayaran ${payment.invoice_no}? Membership akan aktif otomatis.`}
                    className={cn(buttonStyles.primary, "px-4 py-2.5 text-xs")}
                  >
                    <Check className="size-4" /> Verifikasi
                  </ConfirmSubmit>
                  <ConfirmSubmit
                    name="action"
                    value="reject"
                    message={`Tolak pembayaran ${payment.invoice_no}?`}
                    className={cn(buttonStyles.danger, "px-4 py-2.5 text-xs")}
                  >
                    <X className="size-4" /> Tolak
                  </ConfirmSubmit>
                </form>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<BadgeCheck className="size-5" />}
            title="Tidak ada pembayaran menunggu"
            description="Semua pengajuan membership sudah diproses."
          />
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <Crown className="size-4 text-amber-300" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Paket membership</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.id} className="surface-soft p-4">
              <div className="flex items-start justify-between">
                <span className="text-2xl">{plan.emoji}</span>
                {!plan.active && (
                  <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[9px] font-bold uppercase text-rose-300">
                    Nonaktif
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm font-bold text-white">{plan.name}</p>
              <p className="text-[11px] font-bold text-amber-300">
                {plan.price === 0 ? "Gratis" : formatRupiah(plan.price)}{" "}
                <span className="font-normal text-zinc-500">/ {plan.duration_days} hari</span>
              </p>
              <p className="mt-2 inline-flex items-center gap-1 text-[10px] text-zinc-500">
                <Users className="size-3" /> {plan.member_count ?? 0} member aktif
              </p>
              <ul className="mt-2 space-y-1">
                {plan.benefits.split("\n").slice(0, 3).map((benefit) => (
                  <li key={benefit} className="flex items-center gap-1.5 text-[10px] text-zinc-500">
                    <Check className="size-3 text-emerald-400" /> {benefit}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="surface p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-neon" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Status membership anggota</h2>
          </div>
          <span className="text-[11px] text-zinc-500">{memberships.length} record</span>
        </div>

        <div className="mt-4 divide-y divide-white/5">
          {memberships.map((membership) => (
            <div key={membership.id} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-xs font-bold text-white">{membership.user_name}</p>
                  <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase text-zinc-400">
                    {membership.plan_badge || membership.plan_name}
                  </span>
                </div>
                <p className="text-[10px] text-zinc-500">{membership.user_email}</p>
              </div>
              <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold uppercase", MEMBERSHIP_STATUS[membership.status])}>
                {membership.status}
              </span>
              <span className="text-right text-[10px] text-zinc-500">
                {membership.ends_at ? `s/d ${formatDateShort(membership.ends_at.slice(0, 10))}` : "Belum aktif"}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="surface p-5">
        <div className="flex items-center gap-2">
          <Landmark className="size-4 text-neon" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Riwayat pembayaran</h2>
        </div>
        <div className="mt-4 divide-y divide-white/5">
          {payments.map((payment) => {
            const status = PAYMENT_STATUS[payment.status] ?? PAYMENT_STATUS.pending;
            return (
              <div key={payment.id} className="flex flex-wrap items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-zinc-200">
                    {payment.user_name} · {payment.plan_name ?? "Membership"}
                  </p>
                  <p className="text-[10px] text-zinc-500">
                    {payment.invoice_no} · {formatRupiah(payment.amount)} · {METHOD_LABELS[payment.method]} ·{" "}
                    {timeAgo(payment.created_at)}
                  </p>
                </div>
                <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold uppercase", status.className)}>
                  {status.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
