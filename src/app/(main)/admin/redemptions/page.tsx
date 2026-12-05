import type { Metadata } from "next";
import { Coins, ShoppingBag, Sparkles } from "lucide-react";
import { RarityPill } from "@/components/cosmetics";
import { Alert, EmptyState, PageHeader } from "@/components/ui";
import { getAllRedemptions } from "@/lib/queries";
import { KIND_LABELS } from "@/lib/cosmetics";
import { formatPoints, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Riwayat Pembelian" };

export default async function AdminRedemptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const purchases = getAllRedemptions();
  const totalPoints = purchases.reduce((sum, purchase) => sum + purchase.cost_points, 0);

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Admin"
        title="Riwayat Pembelian"
        description="Semua pembelian item kosmetik tercatat otomatis. Tidak ada approval — poin terpotong saat item dibeli."
        action={
          <div className="flex gap-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Transaksi</p>
              <p className="display text-3xl leading-none text-white">{purchases.length}</p>
            </div>
            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Poin terpakai</p>
              <p className="display text-3xl leading-none text-amber-300">{formatPoints(totalPoints)}</p>
            </div>
          </div>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <section className="surface p-5">
        <div className="flex items-center gap-2">
          <ShoppingBag className="size-4 text-neon" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Semua transaksi</h2>
        </div>

        {purchases.length > 0 ? (
          <div className="mt-4 divide-y divide-white/5">
            {purchases.map((purchase) => (
              <div key={purchase.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-black/30 text-lg">
                  {purchase.reward_kind === "pet" ? purchase.reward_payload : purchase.reward_kind === "title" ? "✨" : "🖼️"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-xs font-bold text-white">{purchase.reward_name}</p>
                    <RarityPill rarity={purchase.reward_rarity} />
                  </div>
                  <p className="text-[10px] text-zinc-500">
                    {purchase.user_name} · {KIND_LABELS[purchase.reward_kind]} · {timeAgo(purchase.created_at)}
                  </p>
                </div>
                <p className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                  <Coins className="size-3.5" /> −{formatPoints(purchase.cost_points)}
                </p>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-300">
                  Selesai
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState
              icon={<Sparkles className="size-5" />}
              title="Belum ada pembelian"
              description="Transaksi item kosmetik akan muncul di sini."
            />
          </div>
        )}
      </section>

      <p className="text-[11px] leading-relaxed text-zinc-600">
        Catatan: pembelian digital tidak memerlukan pengiriman fisik. Petugas tidak perlu approve atau mengubah
        status apa pun.
      </p>
    </div>
  );
}
