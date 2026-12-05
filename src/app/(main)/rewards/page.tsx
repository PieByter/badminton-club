import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Gift, LogIn, Sparkles, Ticket, Trophy, Wallet } from "lucide-react";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Alert, buttonStyles, EmptyState, PageHeader } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { redeemRewardAction } from "@/lib/actions/member";
import { getRewards, getUserRedemptions } from "@/lib/queries";
import { REWARD_CATEGORY_LABELS } from "@/lib/tiers";
import { cn, formatPoints, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Rewards" };

const CATEGORIES = ["all", "racket", "string", "shuttlecock", "apparel", "profile", "other"] as const;

export default async function RewardsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; ok?: string; error?: string }>;
}) {
  const { category, ok, error } = await searchParams;
  const user = await getCurrentUser();
  const rewards = getRewards();
  const activeCategory = CATEGORIES.includes(category as (typeof CATEGORIES)[number]) ? category : "all";
  const filtered = activeCategory === "all" ? rewards : rewards.filter((reward) => reward.category === activeCategory);
  const myRedemptions = user ? getUserRedemptions(user.id).filter((r) => r.status === "pending") : [];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Rewards store"
        title="Tukar Poin"
        description="Poin dari kehadiran dan kemenangan bisa ditukar dengan gear badminton dan item profil eksklusif."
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

      {user && myRedemptions.length > 0 && (
        <section className="surface-soft p-4">
          <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">
            <Ticket className="size-3.5 text-amber-300" /> Redeem menunggu approval
          </p>
          <div className="flex flex-wrap gap-2">
            {myRedemptions.map((redemption) => (
              <span
                key={redemption.id}
                className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 py-1 pl-2 pr-3 text-xs font-semibold text-amber-200"
              >
                <span>{redemption.reward_emoji}</span> {redemption.reward_name}
              </span>
            ))}
          </div>
          <Link href="/profile" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-neon hover:underline">
            Lihat status redeem <ArrowRight className="size-3" />
          </Link>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
          {CATEGORIES.map((item) => (
            <Link
              key={item}
              href={item === "all" ? "/rewards" : `/rewards?category=${item}`}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                activeCategory === item ? "bg-neon text-[#07110a]" : "text-zinc-400 hover:text-white",
              )}
            >
              {item === "all" ? "Semua" : REWARD_CATEGORY_LABELS[item]}
            </Link>
          ))}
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
            const affordable = user ? user.points >= reward.cost_points : false;
            const outOfStock = reward.stock <= 0;
            return (
              <div key={reward.id} className="surface group relative flex flex-col overflow-hidden p-5 transition hover:border-neon/20">
                <div className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-neon/5 blur-2xl transition group-hover:bg-neon/10" />
                <div className="flex items-start justify-between">
                  <span className="grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/5 text-3xl">
                    {reward.emoji}
                  </span>
                  <span className="rounded-full bg-white/5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                    {REWARD_CATEGORY_LABELS[reward.category] ?? reward.category}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold leading-snug text-white">{reward.name}</h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-zinc-500">{reward.description}</p>

                <div className="mt-4 flex items-center justify-between">
                  <p className="inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-300">
                    <Gift className="size-4" /> {formatPoints(reward.cost_points)}
                    <span className="text-[10px] font-semibold text-zinc-500">poin</span>
                  </p>
                  <p className={cn("text-[10px] font-semibold", outOfStock ? "text-rose-400" : "text-zinc-500")}>
                    {outOfStock ? "Stok habis" : `Stok ${reward.stock}`}
                  </p>
                </div>

                {user ? (
                  <form action={redeemRewardAction} className="mt-4">
                    <input type="hidden" name="rewardId" value={reward.id} />
                    <ConfirmSubmit
                      disabled={!affordable || outOfStock}
                      message={`Tukar ${formatPoints(reward.cost_points)} poin untuk ${reward.name}?`}
                      className={cn(
                        "w-full",
                        affordable && !outOfStock ? buttonStyles.primary : buttonStyles.dark,
                      )}
                    >
                      {outOfStock ? "Stok habis" : affordable ? "Tukar poin" : "Poin belum cukup"}
                    </ConfirmSubmit>
                  </form>
                ) : (
                  <Link href="/login?next=/rewards" className={cn(buttonStyles.dark, "mt-4 w-full")}>
                    <LogIn className="size-4" /> Masuk untuk tukar
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Gift className="size-5" />}
          title="Belum ada reward di kategori ini"
          description="Admin sedang menyiapkan stok baru. Cek kategori lain dulu."
          action={<Link href="/rewards" className={buttonStyles.dark}>Lihat semua reward</Link>}
        />
      )}

      <section className="grid gap-4 md:grid-cols-2">
        <div className="surface-soft p-5">
          <div className="flex items-center gap-2">
            <Trophy className="size-4 text-neon" />
            <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-300">Cara dapat poin</h2>
          </div>
          <div className="mt-4 space-y-2.5">
            {[
              { label: "Hadir sesi main", value: "+10", desc: "Ditandai admin setelah sesi" },
              { label: "Menang match", value: "+25", desc: "Otomatis saat hasil dicatat" },
              { label: "Kalah match", value: "+5", desc: "Tetap dapat walau kalah" },
              { label: "Bonus admin", value: "+?", desc: "Event khusus atau kontribusi" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-zinc-200">{item.label}</p>
                  <p className="text-[10px] text-zinc-600">{item.desc}</p>
                </div>
                <span className="font-mono font-bold text-amber-300">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-soft p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-neon" />
            <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-300">Cara redeem</h2>
          </div>
          <ol className="mt-4 space-y-3 text-xs text-zinc-500">
            <li className="flex gap-3">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-neon/10 text-[10px] font-bold text-neon">1</span>
              Pilih reward dan klik “Tukar poin”.
            </li>
            <li className="flex gap-3">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-neon/10 text-[10px] font-bold text-neon">2</span>
              Poin langsung dipotong, redeem masuk status <span className="font-semibold text-amber-300">menunggu</span>.
            </li>
            <li className="flex gap-3">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-neon/10 text-[10px] font-bold text-neon">3</span>
              Admin approve dan siapkan barang. Ambil di venue sesi berikutnya.
            </li>
            <li className="flex gap-3">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-neon/10 text-[10px] font-bold text-neon">4</span>
              Batal sebelum diproses = poin dikembalikan penuh.
            </li>
          </ol>
        </div>
      </section>

      {user && (
        <section className="surface p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Redeem terakhir</h2>
            </div>
            <Link href="/profile" className="text-[11px] font-bold text-neon hover:underline">
              Semua riwayat
            </Link>
          </div>
          {getUserRedemptions(user.id).length > 0 ? (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {getUserRedemptions(user.id)
                .slice(0, 4)
                .map((redemption) => (
                  <div key={redemption.id} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3">
                    <span className="text-xl">{redemption.reward_emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-white">{redemption.reward_name}</p>
                      <p className="text-[10px] text-zinc-600">{timeAgo(redemption.created_at)}</p>
                    </div>
                    <span className="text-[10px] font-semibold uppercase text-zinc-500">{redemption.status}</span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-zinc-600">Belum ada redeem.</p>
          )}
        </section>
      )}
    </div>
  );
}
