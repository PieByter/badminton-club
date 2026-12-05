import type { Metadata } from "next";
import { Plus, Power, Sparkles, Star } from "lucide-react";
import { CreateRewardForm } from "@/components/admin/forms";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { FramedAvatar, PetBubble, RarityPill } from "@/components/cosmetics";
import { PetSprite } from "@/components/pets";
import { Alert, buttonStyles, EmptyState, PageHeader } from "@/components/ui";
import { toggleRewardAction } from "@/lib/actions/admin";
import { getRewards } from "@/lib/queries";
import { getBannerTheme } from "@/lib/banners";
import { KIND_LABELS } from "@/lib/cosmetics";
import { cn, formatPoints } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelola Cosmetics" };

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
        title="Kelola Cosmetics"
        description="Atur katalog item digital: frame avatar, special title, pet, dan banner profil animasi. Semua dibeli langsung dengan poin."
        action={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Item aktif</p>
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
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Item baru</h2>
          </div>
          <CreateRewardForm />
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Katalog item</h2>
            </div>
            <p className="text-[11px] text-zinc-500">{rewards.length} item</p>
          </div>

          {rewards.length > 0 ? (
            rewards.map((reward) => (
              <div key={reward.id} className="surface flex flex-wrap items-center gap-3 p-3.5">
                <div className="grid size-14 shrink-0 place-items-center rounded-xl border border-white/10 bg-black/30">
                  {reward.kind === "frame" ? (
                    <FramedAvatar name="SC" size="sm" frameKey={reward.payload} />
                  ) : reward.kind === "title" ? (
                    <Star className="size-5 fill-current text-neon" />
                  ) : reward.kind === "pet" ? (
                    <PetSprite pet={reward.payload} size="lg" />
                  ) : (
                    <span className="text-2xl">{getBannerTheme(reward.payload).emoji}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={cn("truncate text-sm font-bold", reward.active ? "text-white" : "text-zinc-500 line-through")}>
                      {reward.name}
                    </p>
                    <RarityPill rarity={reward.rarity} />
                    {!reward.active && (
                      <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[9px] font-bold uppercase text-rose-300">
                        Nonaktif
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[10px] text-zinc-500">
                    {KIND_LABELS[reward.kind]} · {formatPoints(reward.cost_points)} poin
                    {reward.kind === "frame" && ` · style ${reward.payload}`}
                    {reward.kind === "title" && ` · “${reward.payload}”`}
                    {reward.kind === "background" && ` · tema ${getBannerTheme(reward.payload).label}`}
                  </p>
                </div>

                <form action={toggleRewardAction}>
                  <input type="hidden" name="rewardId" value={reward.id} />
                  <ConfirmSubmit
                    message={`${reward.active ? "Nonaktifkan" : "Aktifkan"} item ${reward.name}?`}
                    className={cn(buttonStyles.subtle, "text-[10px]")}
                  >
                    <Power className="size-3.5" /> {reward.active ? "Nonaktifkan" : "Aktifkan"}
                  </ConfirmSubmit>
                </form>
              </div>
            ))
          ) : (
            <EmptyState
              icon={<PetBubble emoji="🛍️" size="md" />}
              title="Belum ada item"
              description="Tambahkan frame, title, pet, atau banner pertama menggunakan form di samping."
            />
          )}

          <div className="surface-soft p-4 text-[11px] leading-relaxed text-zinc-500">
            Item digital tidak punya stok dan tidak perlu approval. Saat member membeli, poin langsung dipotong,
            item masuk koleksi, dan otomatis dipasang pada slot kategorinya.
          </div>
        </section>
      </div>
    </div>
  );
}
