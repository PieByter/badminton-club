import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Newspaper } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/ui";
import { getArticles } from "@/lib/queries";
import { cn, formatDateShort } from "@/lib/utils";

export const metadata: Metadata = { title: "News & Panduan" };

const CATEGORIES = [
  { key: "all", label: "Semua" },
  { key: "tips", label: "Tips" },
  { key: "gear", label: "Gear" },
  { key: "news", label: "Berita" },
  { key: "event", label: "Event" },
];

const CATEGORY_LABELS: Record<string, string> = {
  tips: "Tips",
  gear: "Gear",
  news: "Berita",
  event: "Event",
};

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCategory = CATEGORIES.some((item) => item.key === category) ? category : "all";
  const articles = getArticles(activeCategory === "all" ? undefined : activeCategory);
  const featured = activeCategory === "all" ? articles.find((article) => article.featured === 1) ?? articles[0] : null;
  const list = featured ? articles.filter((article) => article.id !== featured.id) : articles;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="News & guides"
        title="Info & Panduan"
        description="Berita klub, tips teknik, panduan gear, dan cerita dari lapangan. Semua yang dibutuhkan buat naik level."
        action={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Artikel</p>
            <p className="display text-3xl leading-none text-white">{articles.length}</p>
          </div>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
          {CATEGORIES.map((item) => (
            <Link
              key={item.key}
              href={item.key === "all" ? "/news" : `/news?category=${item.key}`}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                activeCategory === item.key ? "bg-neon text-[#07110a]" : "text-zinc-400 hover:text-white",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <p className="text-xs text-zinc-500">Ditulis oleh coach & admin klub.</p>
      </div>

      {featured && (
        <Link
          href={`/news/${featured.slug}`}
          className="surface group relative block overflow-hidden p-6 transition hover:border-neon/30 sm:p-8"
        >
          <div className="court-lines pointer-events-none absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-neon/10 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <span className="grid size-24 shrink-0 place-items-center rounded-3xl border border-white/10 bg-black/30 text-5xl">
              {featured.cover_emoji}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                <span className="rounded-full bg-neon px-2 py-0.5 text-[#07110a]">Featured</span>
                <span className="text-neon">{CATEGORY_LABELS[featured.category]}</span>
                <span className="text-zinc-600">·</span>
                <span className="inline-flex items-center gap-1 text-zinc-500">
                  <CalendarDays className="size-3" /> {formatDateShort(featured.published_at.slice(0, 10))}
                </span>
              </div>
              <h2 className="display mt-2 text-3xl leading-none text-white group-hover:text-neon sm:text-4xl">
                {featured.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">{featured.excerpt}</p>
              <p className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-zinc-300">
                Baca selengkapnya <ArrowUpRight className="size-3.5 text-neon" />
              </p>
            </div>
          </div>
        </Link>
      )}

      {list.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((article) => (
            <Link
              key={article.id}
              href={`/news/${article.slug}`}
              className="surface group flex flex-col overflow-hidden p-5 transition hover:border-neon/25"
            >
              <div className="flex items-start justify-between">
                <span className="grid size-14 place-items-center rounded-2xl border border-white/10 bg-black/30 text-3xl">
                  {article.cover_emoji}
                </span>
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-400">
                  {CATEGORY_LABELS[article.category]}
                </span>
              </div>
              <h2 className="mt-3 text-base font-bold leading-snug text-white transition group-hover:text-neon">
                {article.title}
              </h2>
              <p className="mt-1.5 line-clamp-3 flex-1 text-xs leading-relaxed text-zinc-500">{article.excerpt}</p>
              <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3 text-[10px] text-zinc-600">
                <span>{article.author}</span>
                <span>{formatDateShort(article.published_at.slice(0, 10))}</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Newspaper className="size-5" />}
          title="Belum ada artikel di kategori ini"
          description="Cek kategori lain atau kembali lagi nanti."
        />
      )}
    </div>
  );
}
