import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Pencil } from "lucide-react";
import { EditSessionForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/ui";
import { getSession } from "@/lib/queries";
import { formatDate, formatTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Edit Jadwal" };

export default async function EditSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = getSession(Number(id));
  if (!session) notFound();

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/admin/sessions/${session.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-white"
        >
          <ArrowLeft className="size-4" /> Kembali ke kelola sesi
        </Link>
        <Link
          href={`/sessions/${session.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-neon"
        >
          Lihat halaman publik <ExternalLink className="size-3.5" />
        </Link>
      </div>

      <PageHeader
        eyebrow="Admin · Jadwal"
        title="Edit Jadwal"
        description={`${session.title} · ${formatDate(session.date)} · ${formatTime(session.start_time)}–${formatTime(session.end_time)}`}
        action={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            <Pencil className="size-3" /> Mode edit
          </span>
        }
      />

      <div className="mx-auto w-full max-w-2xl">
        <section className="surface p-6">
          <EditSessionForm
            session={{
              id: session.id,
              title: session.title,
              date: session.date,
              start_time: session.start_time,
              end_time: session.end_time,
              venue: session.venue,
              court: session.court,
              address: session.address,
              map_url: session.map_url,
              capacity: session.capacity,
              court_count: session.court_count,
              no_show_fine: session.no_show_fine,
              level: session.level,
              notes: session.notes,
            }}
          />
        </section>
        <p className="mt-3 text-center text-[11px] text-zinc-600">
          Perubahan langsung terlihat di jadwal publik dan halaman detail sesi.
        </p>
      </div>
    </div>
  );
}
