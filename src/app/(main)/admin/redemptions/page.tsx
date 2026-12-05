import type { Metadata } from "next";
import { Check, Gift, PackageCheck, Ticket, X } from "lucide-react";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Alert, buttonStyles, EmptyState, PageHeader } from "@/components/ui";
import { processRedemptionAction } from "@/lib/actions/admin";
import { getAllRedemptions } from "@/lib/queries";
import { cn, formatPoints, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelola Redeem" };

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-300",
  approved: "bg-sky-500/15 text-sky-300",
  fulfilled: "bg-emerald-500/15 text-emerald-300",
  rejected: "bg-rose-500/15 text-rose-300",
  cancelled: "bg-white/5 text-zinc-400",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Menunggu",
  approved: "Disetujui",
  fulfilled: "Selesai",
  rejected: "Ditolak",
  cancelled: "Dibatalkan",
};

export default async function AdminRedemptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const redemptions = getAllRedemptions();
  const pending = redemptions.filter((redemption) => redemption.status === "pending");
  const processed = redemptions.filter((redemption) => redemption.status !== "pending");

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Admin"
        title="Kelola Redeem"
        description="Proses penukaran poin: approve, selesaikan, atau tolak (poin otomatis dikembalikan)."
        action={
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Menunggu</p>
            <p className="display text-3xl leading-none text-amber-300">{pending.length}</p>
          </div>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Ticket className="size-4 text-amber-300" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Menunggu proses</h2>
        </div>

        {pending.length > 0 ? (
          pending.map((redemption) => (
            <div key={redemption.id} className="surface flex flex-wrap items-center gap-3 p-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-2xl">
                {redemption.reward_emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">{redemption.reward_name}</p>
                <p className="text-[11px] text-zinc-500">
                  {redemption.user_name} · {formatPoints(redemption.cost_points)} poin · {timeAgo(redemption.created_at)}
                </p>
              </div>
              <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase", STATUS_STYLES[redemption.status])}>
                {STATUS_LABELS[redemption.status]}
              </span>
              <div className="flex flex-wrap gap-1.5">
                <form action={processRedemptionAction}>
                  <input type="hidden" name="redemptionId" value={redemption.id} />
                  <input type="hidden" name="action" value="approve" />
                  <button type="submit" className={cn(buttonStyles.dark, "px-3 py-1.5 text-[11px]")}>
                    <Check className="size-3.5" /> Approve
                  </button>
                </form>
                <form action={processRedemptionAction}>
                  <input type="hidden" name="redemptionId" value={redemption.id} />
                  <input type="hidden" name="action" value="fulfill" />
                  <ConfirmSubmit
                    message={`Tandai ${redemption.reward_name} sudah diserahkan ke ${redemption.user_name}?`}
                    className={cn(buttonStyles.primary, "px-3 py-1.5 text-[11px]")}
                  >
                    <PackageCheck className="size-3.5" /> Serahkan
                  </ConfirmSubmit>
                </form>
                <form action={processRedemptionAction}>
                  <input type="hidden" name="redemptionId" value={redemption.id} />
                  <input type="hidden" name="action" value="reject" />
                  <ConfirmSubmit
                    message={`Tolak redeem ${redemption.reward_name}? Poin akan dikembalikan.`}
                    className={cn(buttonStyles.danger, "px-3 py-1.5 text-[11px]")}
                  >
                    <X className="size-3.5" /> Tolak
                  </ConfirmSubmit>
                </form>
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            icon={<Gift className="size-5" />}
            title="Tidak ada redeem menunggu"
            description="Semua permintaan redeem sudah diproses."
          />
        )}
      </section>

      <section className="surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Riwayat redeem</h2>
          <span className="text-[11px] text-zinc-500">{processed.length} transaksi</span>
        </div>

        {processed.length > 0 ? (
          <div className="mt-4 divide-y divide-white/5">
            {processed.map((redemption) => (
              <div key={redemption.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="grid size-9 place-items-center rounded-lg bg-white/5 text-lg">{redemption.reward_emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-zinc-200">{redemption.reward_name}</p>
                  <p className="text-[10px] text-zinc-500">
                    {redemption.user_name} · {formatPoints(redemption.cost_points)} poin · {timeAgo(redemption.created_at)}
                  </p>
                </div>
                <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold uppercase", STATUS_STYLES[redemption.status])}>
                  {STATUS_LABELS[redemption.status]}
                </span>
                {(redemption.status === "approved" || redemption.status === "pending") && (
                  <form action={processRedemptionAction}>
                    <input type="hidden" name="redemptionId" value={redemption.id} />
                    <input type="hidden" name="action" value="fulfill" />
                    <button type="submit" className={buttonStyles.subtle}>
                      Tandai selesai
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 py-6 text-center text-xs text-zinc-600">Belum ada riwayat redeem.</p>
        )}
      </section>
    </div>
  );
}
