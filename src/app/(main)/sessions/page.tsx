import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Plus, Sparkles } from "lucide-react";
import { SessionCard } from "@/components/session-card";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getSessions } from "@/lib/queries";
import { cn, todayIso } from "@/lib/utils";

export const metadata: Metadata = { title: "Jadwal Main" };

export default async function SessionsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams;
  const user = await getCurrentUser();
  const sessions = getSessions(60);
  const today = todayIso();

  const upcoming = sessions
    .filter((session) => session.date >= today && (session.status === "open" || session.status === "closed"))
    .sort((a, b) => `${a.date}${a.start_time}`.localeCompare(`${b.date}${b.start_time}`));
  const history = sessions.filter((session) => !upcoming.some((item) => item.id === session.id));

  const activeView = view === "history" ? "history" : "upcoming";
  const list = activeView === "history" ? history : upcoming;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Sesi main"
        title="Jadwal Main"
        description="Semua sesi open play, sparing, dan clinic. Lihat list pemain yang sudah join, lalu amankan slotmu."
        action={
          user?.role === "admin" ? (
            <ButtonLink href="/admin/sessions">
              <Plus className="size-4" /> Kelola sesi
            </ButtonLink>
          ) : (
            <ButtonLink href="/register" variant="dark">
              <Sparkles className="size-4" /> Jadi anggota
            </ButtonLink>
          )
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-white/10 bg-white/[0.03] p-1">
          <Link
            href="/sessions"
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold transition",
              activeView === "upcoming" ? "bg-neon text-[#07110a]" : "text-zinc-400 hover:text-white",
            )}
          >
            Mendatang <span className="ml-1 text-[10px] opacity-70">{upcoming.length}</span>
          </Link>
          <Link
            href="/sessions?view=history"
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold transition",
              activeView === "history" ? "bg-white/10 text-white" : "text-zinc-400 hover:text-white",
            )}
          >
            Riwayat <span className="ml-1 text-[10px] opacity-70">{history.length}</span>
          </Link>
        </div>
        <p className="text-xs text-zinc-500">
          {activeView === "upcoming" ? "Slot terbatas — join lebih awal." : "Hasil dan keseruan sesi sebelumnya."}
        </p>
      </div>

      {list.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((session) => (
            <SessionCard key={session.id} session={session} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<CalendarDays className="size-5" />}
          title={activeView === "upcoming" ? "Belum ada sesi mendatang" : "Belum ada riwayat sesi"}
          description={
            activeView === "upcoming"
              ? "Admin akan menambahkan jadwal baru. Cek lagi nanti!"
              : "Setelah sesi selesai, riwayat dan hasil match akan muncul di sini."
          }
        />
      )}
    </div>
  );
}
