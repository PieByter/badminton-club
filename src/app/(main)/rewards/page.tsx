import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Image as ImageIcon, LogIn, Palette, PawPrint, Sparkles, Star, Wallet } from "lucide-react";
import { BannerBackdrop } from "@/components/banner-backdrop";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { FramedAvatar, PetBubble, RarityPill, TitleBadge } from "@/components/cosmetics";
import { PetSprite } from "@/components/pets";
import { Alert, buttonStyles, EmptyState, PageHeader } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { equipCosmeticAction, purchaseCosmeticAction } from "@/lib/actions/member";
import { getEquippedCosmetics, getRewards, getUserItems } from "@/lib/queries";
import { getBannerTheme } from "@/lib/banners";
import { KIND_LABELS, RARITY_LABELS } from "@/lib/cosmetics";
import type { CosmeticKind } from "@/lib/cosmetics";
import { getPet } from "@/lib/pets";
import { cn, formatPoints } from "@/lib/utils";

export const metadata: Metadata = { title: "Cosmetic Shop" };

const TABS: Array<{ key: "all" | CosmeticKind; label: string }> = [
  { key: "all", label: "Semua" },
  { key: "frame", label: "Frame" },
  { key: "title", label: "Title" },
  { key: "pet", label: "Pet" },
  { key: "background", label: "Banner" },
];

export default async function RewardsPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; ok?: string; error?: string }>;
}) {
  const { kind, ok, error } = await searchParams;
  const user = await getCurrentUser();
  const rewards = getRewards();
  const activeTab = TABS.some((tab) => tab.key === kind) ? (kind as CosmeticKind | "all") : "all";
  const filtered = activeTab === "all" ? rewards : rewards.filter((reward) => reward.kind === activeTab);
  const items = user ? getUserItems(user.id) : [];
  const owned = new Map(items.map((item) => [item.reward_id, item]));
  const equipped = user ? getEquippedCosmetics(user.id) : {};
  const equippedCount = Object.keys(equipped).length;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Cosmetic shop"
        title="Toko Item"
        description="Poinmu hanya untuk item digital: frame avatar, special title, pet, dan banner profil animasi. Beli sekali, pakai selamanya. Satu item pet mencakup semua varian spesiesnya."
        action={
          <div className="flex items-center gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/5 px-5 py-3">
            <Wallet className="size-5 text-amber-300" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Saldo poin</p>
              <p className="display text-3xl leading-none text-amber-300">{user ? formatPoints(user.points) : "—"}</p>
            </div>
          </div>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      {user && (
        <section className="surface-soft flex flex-wrap items-center gap-4 p-4">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-neon" />
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">Lagi dipakai</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {equipped.frame && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-zinc-300">
                <Palette className="size-3 text-neon" /> {equipped.frame.name}
              </span>
            )}
            {equipped.title && (
              <TitleBadge title={equipped.title.payload} rarity={equipped.title.rarity} />
            )}
            {equipped.pet && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-zinc-300">
                <PetSprite pet={equipped.pet.payload} size="sm" interactive seed={user?.name} /> {equipped.pet.name}
              </span>
            )}
            {equipped.background && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-zinc-300">
                <ImageIcon className="size-3 text-neon" /> {equipped.background.name}
              </span>
            )}
            {equippedCount === 0 && (
              <span className="text-[11px] text-zinc-600">Belum ada item terpasang. Beli item pertamamu!</span>
            )}
          </div>
          <div className="ml-auto flex items-center gap-3">
            <p className="text-[10px] text-zinc-500">{items.length} item dimiliki</p>
            <Link href="/profile" className="inline-flex items-center gap-1 text-[11px] font-bold text-neon hover:underline">
              Koleksi saya <ArrowRight className="size-3" />
            </Link>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
          {TABS.map((tab) => {
            const count = tab.key === "all" ? rewards.length : rewards.filter((reward) => reward.kind === tab.key).length;
            return (
              <Link
                key={tab.key}
                href={tab.key === "all" ? "/rewards" : `/rewards?kind=${tab.key}`}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  activeTab === tab.key ? "bg-neon text-[#07110a]" : "text-zinc-400 hover:text-white",
                )}
              >
                {tab.key === "pet" && <PawPrint className="size-3" />}
                {tab.key === "title" && <Star className="size-3" />}
                {tab.key === "background" && <ImageIcon className="size-3" />}
                {tab.label}
                <span className="text-[9px] opacity-60">{count}</span>
              </Link>
            );
          })}
        </div>
        <p className="text-xs text-zinc-500">
          Hadir <span className="font-bold text-amber-300">+10</span> · Menang{" "}
          <span className="font-bold text-amber-300">+25</span> · Kalah{" "}
          <span className="font-bold text-amber-300">+5</span>
        </p>
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((reward) => {
            const ownedItem = owned.get(reward.id);
            const isEquipped = ownedItem?.equipped === 1;
            const affordable = user ? user.points >= reward.cost_points : false;
            const bannerTheme = reward.kind === "background" ? getBannerTheme(reward.payload) : null;
            return (
              <div
                key={reward.id}
                className="surface group relative flex flex-col overflow-hidden transition hover:border-neon/25"
              >
                <div className="relative flex h-36 items-center justify-center overflow-hidden border-b border-white/5 bg-black/30">
                  {reward.kind === "background" ? (
                    <div className="absolute inset-0">
                      <BannerBackdrop theme={reward.payload} preview particles={false} />
                      <div className="relative flex h-full items-end p-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
                          <span>{bannerTheme?.emoji}</span> {bannerTheme?.label}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="court-lines pointer-events-none absolute inset-0 opacity-40" />
                      <div className="pointer-events-none absolute right-0 top-0 size-32 rounded-full bg-neon/5 blur-2xl" />
                      <div className="relative">
                        {reward.kind === "frame" ? (
                          <FramedAvatar
                            name={user?.name ?? "Kamu"}
                            color={user?.avatar_color ?? "lime"}
                            size="lg"
                            frameKey={reward.payload}
                            petKey={equipped.pet?.payload}
                            petInteractive
                            petName={equipped.pet?.name}
                          />
                        ) : reward.kind === "title" ? (
                          <TitleBadge title={reward.payload} rarity={reward.rarity} className="px-3 py-1 text-xs" />
                        ) : (
                          <div className="flex flex-col items-center gap-2">
                            <PetSprite pet={reward.payload} size="3xl" interactive />
                            {(() => {
                              const species = getPet(reward.payload);
                              if (species.variants.length <= 1) return null;
                              return (
                                <div className="flex flex-wrap items-center justify-center gap-1">
                                  {species.variants.map((variant, index) => (
                                    <span
                                      key={variant.name}
                                      title={variant.name}
                                      className="rounded-full border border-white/10 bg-black/40 p-0.5"
                                    >
                                      <PetSprite pet={reward.payload} variant={index} size="xs" />
                                    </span>
                                  ))}
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                  <div className="absolute left-3 top-3 z-10 flex gap-1.5">
                    <RarityPill rarity={reward.rarity} />
                  </div>
                  <span className="absolute right-3 top-3 z-10 rounded-full bg-black/50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-400">
                    {KIND_LABELS[reward.kind]}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold leading-snug text-white">{reward.name}</h3>
                    {ownedItem && (
                      <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-300">
                        {isEquipped ? "Dipasang" : "Dimiliki"}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-zinc-500">{reward.description}</p>

                  <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                    <p className="inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-300">
                      <Star className="size-3.5" /> {formatPoints(reward.cost_points)}
                      <span className="text-[10px] font-semibold text-zinc-500">poin</span>
                    </p>
                    <span className="text-[10px] font-semibold text-zinc-600">{RARITY_LABELS[reward.rarity]}</span>
                  </div>

                  <div className="mt-3">
                    {!user ? (
                      <Link href="/login?next=/rewards" className={cn(buttonStyles.dark, "w-full")}>
                        <LogIn className="size-4" /> Masuk untuk beli
                      </Link>
                    ) : ownedItem ? (
                      <form action={equipCosmeticAction}>
                        <input type="hidden" name="itemId" value={ownedItem.id} />
                        <input
                          type="hidden"
                          name="redirectTo"
                          value={reward.kind === "background" ? "/profile" : "/rewards"}
                        />
                        <input type="hidden" name="equip" value={isEquipped ? "0" : "1"} />
                        <button
                          type="submit"
                          className={cn(isEquipped ? buttonStyles.dark : buttonStyles.outline, "w-full")}
                        >
                          {isEquipped ? (
                            <>
                              <Check className="size-4" /> Lepas item
                            </>
                          ) : (
                            <>
                              <Sparkles className="size-4" /> Pakai item
                            </>
                          )}
                        </button>
                      </form>
                    ) : (
                      <form action={purchaseCosmeticAction}>
                        <input type="hidden" name="rewardId" value={reward.id} />
                        <ConfirmSubmit
                          disabled={!affordable}
                          message={`Beli ${reward.name} dengan ${formatPoints(reward.cost_points)} poin?`}
                          className={cn("w-full", affordable ? buttonStyles.primary : buttonStyles.dark)}
                        >
                          {affordable ? "Beli & pasang" : "Poin belum cukup"}
                        </ConfirmSubmit>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Sparkles className="size-5" />}
          title="Belum ada item di kategori ini"
          description="Admin sedang menyiapkan item baru. Cek kategori lain dulu."
          action={<Link href="/rewards" className={buttonStyles.dark}>Lihat semua item</Link>}
        />
      )}

      <section className="grid gap-4 md:grid-cols-2">
        <div className="surface-soft p-5">
          <div className="flex items-center gap-2">
            <Palette className="size-4 text-neon" />
            <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-300">Cara kerja item</h2>
          </div>
          <div className="mt-4 space-y-2.5 text-xs text-zinc-500">
            <p className="flex gap-3">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-neon/10 text-[10px] font-bold text-neon">1</span>
              Pilih item dan klik “Beli & pasang”. Poin langsung terpotong. Banner bisa langsung upload foto dari profil.
            </p>
            <p className="flex gap-3">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-neon/10 text-[10px] font-bold text-neon">2</span>
              Item masuk koleksi dan otomatis aktif di slotnya. Tidak perlu approval admin.
            </p>
            <p className="flex gap-3">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-neon/10 text-[10px] font-bold text-neon">3</span>
              Ganti-ganti kapan saja dari halaman ini atau dari koleksi di profil.
            </p>
          </div>
        </div>

        <div className="surface-soft p-5">
          <div className="flex items-center gap-2">
            <PetBubble pet="bird" size="sm" />
            <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-300">Tampil di mana?</h2>
          </div>
          <div className="mt-4 space-y-2.5 text-xs text-zinc-500">
            <p className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-neon" /> Frame membungkus avatar di header, profil, dan ranking.
            </p>
            <p className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-neon" /> Title tampil di kartu pemain dan papan peringkat.
            </p>
            <p className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-neon" /> Pet menemani avatar dengan bubble kecil yang lucu.
            </p>
            <p className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-neon" /> Banner tampil di header profil dan profil publik dengan foto + animasi pilihanmu.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
