import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, UserRound } from "lucide-react";
import { buttonStyles } from "@/components/ui";
import { getArticle, getLatestArticles } from "@/lib/queries";
import { formatDateShort } from "@/lib/utils";

const CATEGORY_LABELS: Record<string, string> = {
  tips: "Tips",
  gear: "Gear",
  news: "Berita",
  event: "Event",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  return {
    title: article ? article.title : "Artikel",
    description: article?.excerpt,
  };
}

function ArticleContent({ content }: { content: string }) {
  const blocks = content.split(/\n\n+/);

  return (
    <div className="space-y-5">
      {blocks.map((block, index) => {
        if (block.startsWith("## ")) {
          return (
            <h2 key={index} className="display pt-2 text-3xl leading-none text-white">
              {block.slice(3)}
            </h2>
          );
        }

        const lines = block.split("\n").filter(Boolean);
        if (lines.length > 0 && lines.every((line) => line.trim().startsWith("- "))) {
          return (
            <ul key={index} className="space-y-2">
              {lines.map((line) => (
                <li key={line} className="flex gap-2 text-sm leading-relaxed text-zinc-400">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-neon" />
                  {line.replace(/^-\s*/, "")}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index} className="text-sm leading-relaxed text-zinc-400">
            {block}
          </p>
        );
      })}
    </div>
  );
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const related = getLatestArticles(3).filter((item) => item.id !== article.id).slice(0, 2);

  return (
    <div className="space-y-7">
      <Link href="/news" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-white">
        <ArrowLeft className="size-4" /> Kembali ke info
      </Link>

      <article className="surface relative overflow-hidden p-6 sm:p-9">
        <div className="court-lines pointer-events-none absolute inset-0 opacity-30" />
        <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-neon/10 blur-3xl" />
        <div className="relative max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
            <span className="rounded-full bg-neon/10 px-2.5 py-1 text-neon">{CATEGORY_LABELS[article.category]}</span>
            <span className="inline-flex items-center gap-1 text-zinc-500">
              <CalendarDays className="size-3" /> {formatDateShort(article.published_at.slice(0, 10))}
            </span>
            <span className="inline-flex items-center gap-1 text-zinc-500">
              <UserRound className="size-3" /> {article.author}
            </span>
          </div>

          <span className="mt-5 block text-5xl">{article.cover_emoji}</span>
          <h1 className="display mt-4 text-4xl leading-[0.95] text-white sm:text-6xl">{article.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">{article.excerpt}</p>

          <div className="mt-7 border-t border-white/10 pt-6">
            <ArticleContent content={article.content} />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-neon">Baca juga</p>
            <Link href="/news" className="text-[11px] font-bold text-zinc-400 hover:text-neon">
              Semua artikel
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className="surface-soft group flex items-center gap-3 p-4 transition hover:border-neon/25"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/5 text-2xl">{item.cover_emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white group-hover:text-neon">{item.title}</p>
                  <p className="text-[10px] text-zinc-500">{CATEGORY_LABELS[item.category]}</p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-zinc-600" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="flex justify-center">
        <Link href="/news" className={buttonStyles.dark}>
          <ArrowLeft className="size-4" /> Kembali ke daftar artikel
        </Link>
      </div>
    </div>
  );
}
