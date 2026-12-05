import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ChevronRight, Plus } from "lucide-react";
import { CreateSessionForm } from "@/components/admin/forms";
import { Alert, EmptyState, PageHeader } from "@/components/ui";
import { getSessions } from "@/lib/queries";
import { SESSION_STATUS_LABELS } from "@/lib/tiers";
import { cn, formatDateShort, formatTime, futureDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelola Sesi" };

const STATUS_STYLES: Record<string, string> = {
  open: "bg-neon/15 text-neon",
  closed: "bg-amber-500/15 text-amber-300",
  completed: "bg-white/5 text-zinc-400",
  cancelled: "bg-rose-500/15 text-rose-300",
};

export default async function AdminSessionsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const sessions = getSessions(60);
  const defaultDate = futureDate(3);

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Admin"
        title="Kelola Sesi"
        description="Buat jadwal main, pantau peserta, tandai kehadiran, dan catat hasil match."
        action={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Total sesi</p>
            <p className="display text-3xl leading-none text-white">{sessions.length}</p>
          </div>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="surface h-fit p-5 lg:sticky lg:top-24">
          <div className="mb-4 flex items-center gap-2">
            <Plus className="size-4 text-neon" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Sesi baru</h2>
          </div>
          <CreateSessionForm defaultDate={defaultDate} />
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Semua sesi</h2>
            </div>
            <p className="text-[11px] text-zinc-500">Klik untuk kelola</p>
          </div>

          {sessions.length > 0 ? (
            sessions.map((session) => (
              <Link
                key={session.id}
                href={`/admin/sessions/${session.id}`}
                className="surface group flex items-center gap-3 p-3.5 transition hover:border-neon/25"
              >
                <div className="grid w-12 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] py-2">
                  <span className="display text-xl leading-none text-white">{session.date.slice(8, 10)}</span>
                  <span className="text-[9px] font-bold text-neon">{formatDateShort(session.date).split(" ")[1]?.toUpperCase()}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-bold text-white group-hover:text-neon">{session.title}</p>
                    <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold uppercase", STATUS_STYLES[session.status])}>
                      {SESSION_STATUS_LABELS[session.status]}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                    {formatDateShort(session.date)} · {formatTime(session.start_time)}–{formatTime(session.end_time)} ·{" "}
                    {session.venue}
                  </p>
                </div>
                <div className="text-right text-[10px] text-zinc-500">
                  <p className="font-bold text-white">{session.joinedCount}/{session.capacity}</p>
                  <p>{session.waitlistCount} waitlist</p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-zinc-600" />
              </Link>
            ))
          ) : (
            <EmptyState
              icon={<CalendarDays className="size-5" />}
              title="Belum ada sesi"
              description="Buat sesi pertama menggunakan form di samping."
            />
          )}
        </section>
      </div>
    </div>
  );
}
