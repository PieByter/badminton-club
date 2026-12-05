import type { Metadata } from "next";
import { Gift, PackagePlus, Plus, Power, RefreshCw } from "lucide-react";
import { CreateRewardForm } from "@/components/admin/forms";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Alert, buttonStyles, EmptyState, PageHeader } from "@/components/ui";
import { restockRewardAction, toggleRewardAction } from "@/lib/actions/admin";
import { getRewards } from "@/lib/queries";
import { REWARD_CATEGORY_LABELS } from "@/lib/tiers";
import { cn, formatPoints } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelola Rewards" };

export default async function AdminRewardsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const rewards = getRewards(true);
  const activeCount = rewards.filter((reward) => reward.active === 1).length;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Admin"
        title="Kelola Rewards"
        description="Atur katalog hadiah, harga poin, stok, dan status tampil di halaman rewards."
        action={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Reward aktif</p>
            <p className="display text-3xl leading-none text-white">{activeCount}/{rewards.length}</p>
          </div>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="surface h-fit p-5 lg:sticky lg:top-24">
          <div className="mb-4 flex items-center gap-2">
            <Plus className="size-4 text-neon" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Reward baru</h2>
          </div>
          <CreateRewardForm />
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="size-4 text-amber-300" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Katalog reward</h2>
            </div>
            <p className="text-[11px] text-zinc-500">{rewards.length} item</p>
          </div>

          {rewards.length > 0 ? (
            rewards.map((reward) => (
              <div key={reward.id} className="surface flex flex-wrap items-center gap-3 p-3.5">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-2xl">
                  {reward.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={cn("truncate text-sm font-bold", reward.active ? "text-white" : "text-zinc-500 line-through")}>
                      {reward.name}
                    </p>
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase text-zinc-500">
                      {REWARD_CATEGORY_LABELS[reward.category] ?? reward.category}
                    </span>
                    {!reward.active && (
                      <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[9px] font-bold uppercase text-rose-300">
                        Nonaktif
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[10px] text-zinc-500">
                    {formatPoints(reward.cost_points)} poin · stok {reward.stock}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <form action={restockRewardAction}>
                    <input type="hidden" name="rewardId" value={reward.id} />
                    <button type="submit" className={buttonStyles.subtle} title="Tambah stok 5">
                      <RefreshCw className="size-3.5" /> +5
                    </button>
                  </form>
                  <form action={toggleRewardAction}>
                    <input type="hidden" name="rewardId" value={reward.id} />
                    <ConfirmSubmit
                      message={`${reward.active ? "Nonaktifkan" : "Aktifkan"} reward ${reward.name}?`}
                      className={buttonStyles.subtle}
                    >
                      <Power className="size-3.5" /> {reward.active ? "Nonaktifkan" : "Aktifkan"}
                    </ConfirmSubmit>
                  </form>
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              icon={<PackagePlus className="size-5" />}
              title="Belum ada reward"
              description="Tambahkan reward pertama menggunakan form di samping."
            />
          )}
        </section>
      </div>
    </div>
  );
}
