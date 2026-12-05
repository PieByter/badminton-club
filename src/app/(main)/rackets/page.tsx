import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BadgeInfo, Gauge, Scale, Sparkles, Target, Weight } from "lucide-react";
import { PageHeader, EmptyState, buttonStyles } from "@/components/ui";
import { getRackets } from "@/lib/queries";
import { cn, formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Raket & Gear" };

const CATEGORIES = [
  { key: "all", label: "Semua" },
  { key: "power", label: "Power" },
  { key: "control", label: "Control" },
  { key: "speed", label: "Speed" },
  { key: "all-round", label: "All-round" },
];

const LEVELS = [
  { key: "all", label: "Semua level" },
  { key: "beginner", label: "Beginner" },
  { key: "intermediate", label: "Intermediate" },
  { key: "advanced", label: "Advanced" },
];

const CATEGORY_LABELS: Record<string, string> = {
  power: "Power",
  control: "Control",
  speed: "Speed",
  "all-round": "All-round",
};

const BALANCE_LABELS: Record<string, string> = {
  "head-heavy": "Head-heavy",
  "even-balance": "Even balance",
  "head-light": "Head-light",
};

const FLEX_LABELS: Record<string, string> = {
  stiff: "Stiff",
  medium: "Medium",
  flexible: "Flexible",
};

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export default async function RacketsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; level?: string }>;
}) {
  const { category, level } = await searchParams;
  const all = getRackets();
  const activeCategory = category && CATEGORIES.some((item) => item.key === category) ? category : "all";
  const activeLevel = level && LEVELS.some((item) => item.key === level) ? level : "all";
  const filtered = all.filter(
    (racket) =>
      (activeCategory === "all" || racket.category === activeCategory) &&
      (activeLevel === "all" || racket.level === activeLevel),
  );

  const buildHref = (nextCategory: string, nextLevel: string) => {
    const params = new URLSearchParams();
    if (nextCategory !== "all") params.set("category", nextCategory);
    if (nextLevel !== "all") params.set("level", nextLevel);
    const query = params.toString();
    return query ? `/rackets?${query}` : "/rackets";
  };

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Racket lab"
        title="Raket & Gear"
        description="Spek raket yang sering dipakai anggota Smash Club, lengkap dengan tipe, balance, flex, dan rekomendasi level."
        action={
          <Link href="/news/cara-memilih-raket" className={buttonStyles.dark}>
            <BadgeInfo className="size-4" /> Panduan memilih
          </Link>
        }
      />

      <section className="grid gap-3 md:grid-cols-3">
        {[
          {
            icon: Target,
            title: "Power",
            text: "Head-heavy + stiff. Ledakan smash lebih besar, tapi butuh tenaga dan timing.",
          },
          {
            icon: Scale,
            title: "Control",
            text: "Even balance. Akurasi placement dan pertahanan lebih stabil untuk all-round.",
          },
          {
            icon: Gauge,
            title: "Speed",
            text: "Head-light. Ringan dan cepat untuk drive, net play, dan rotasi doubles.",
          },
        ].map((item) => (
          <div key={item.title} className="surface-soft p-4">
            <span className="grid size-9 place-items-center rounded-xl bg-neon/10 text-neon">
              <item.icon className="size-4" />
            </span>
            <p className="mt-3 text-xs font-bold uppercase tracking-wider text-white">{item.title}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">{item.text}</p>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
          {CATEGORIES.map((item) => (
            <Link
              key={item.key}
              href={buildHref(item.key, activeLevel)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                activeCategory === item.key ? "bg-neon text-[#07110a]" : "text-zinc-400 hover:text-white",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {LEVELS.map((item) => (
            <Link
              key={item.key}
              href={buildHref(activeCategory, item.key)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                activeLevel === item.key
                  ? "border-white/20 bg-white/10 text-white"
                  : "border-white/5 text-zinc-500 hover:text-white",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((racket) => (
            <div key={racket.id} className="surface group relative overflow-hidden p-5 transition hover:border-neon/25">
              <div className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-neon/5 blur-2xl" />
              <div className="relative flex items-start gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-white/10 bg-black/30 text-3xl">
                  {racket.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-400">
                      {racket.brand}
                    </span>
                    <span className="rounded-full bg-neon/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-neon">
                      {CATEGORY_LABELS[racket.category]}
                    </span>
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                      {LEVEL_LABELS[racket.level]}
                    </span>
                  </div>
                  <h2 className="display mt-1.5 text-3xl leading-none text-white group-hover:text-neon">
                    {racket.brand} {racket.model}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">{racket.summary}</p>
                </div>
              </div>

              <div className="relative mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { label: "Balance", value: BALANCE_LABELS[racket.balance] },
                  { label: "Flex", value: FLEX_LABELS[racket.flex] },
                  { label: "Berat", value: racket.weight },
                  { label: "Max tension", value: `${racket.max_tension} lbs` },
                ].map((spec) => (
                  <div key={spec.label} className="rounded-xl border border-white/5 bg-black/20 px-2.5 py-2">
                    <p className="text-[8px] font-bold uppercase tracking-wider text-zinc-600">{spec.label}</p>
                    <p className="mt-0.5 text-[11px] font-bold text-white">{spec.value}</p>
                  </div>
                ))}
              </div>

              <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-3">
                <p className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
                  <Sparkles className="size-3.5 text-amber-300" /> Cocok untuk:{" "}
                  <span className="text-zinc-300">{racket.recommended_style}</span>
                </p>
                <p className="text-xs font-extrabold text-amber-300">
                  {formatRupiah(racket.price_min)} – {formatRupiah(racket.price_max)}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Weight className="size-5" />}
          title="Tidak ada raket untuk filter ini"
          description="Coba pilih kategori atau level lain."
          action={<Link href="/rackets" className={buttonStyles.dark}>Reset filter</Link>}
        />
      )}

      <section className="surface-soft p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neon">Cara memilih</p>
            <h2 className="display mt-1 text-2xl leading-none text-white">Jangan beli karena mahal saja</h2>
          </div>
          <Link href="/news" className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-400 hover:text-neon">
            Baca panduan <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Pemula: ringan, flex, 22–25 lbs.",
            "Menengah: even balance / head-light.",
            "Advanced: head-heavy jika teknik siap.",
            "Coba dulu 15–30 menit sebelum beli.",
          ].map((tip, index) => (
            <div key={tip} className="flex gap-2 rounded-xl border border-white/5 bg-white/[0.03] p-3 text-[11px] text-zinc-400">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-neon/10 text-[9px] font-bold text-neon">
                {index + 1}
              </span>
              {tip}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
