import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Power, Settings2, Trophy } from "lucide-react";
import { CreateTournamentTemplateForm } from "@/components/admin/forms";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Alert, buttonStyles, EmptyState, PageHeader } from "@/components/ui";
import { toggleTournamentTemplateAction } from "@/lib/actions/admin";
import { getTournamentTemplates } from "@/lib/queries";
import { describeTeamFormat, parseTeamFormat, teamFormatQuota } from "@/lib/team-format";
import { TOURNAMENT_FORMAT_LABELS } from "@/lib/tiers";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Template Turnamen" };

export default async function TournamentTemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const templates = getTournamentTemplates(true);
  const activeCount = templates.filter((template) => template.active === 1).length;

  return (
    <div className="space-y-7">
      <Link
        href="/admin/tournaments"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-white"
      >
        <ArrowLeft className="size-4" /> Kembali ke turnamen
      </Link>

      <PageHeader
        eyebrow="Admin · Turnamen"
        title="Template Turnamen"
        description="Buat format turnamen sendiri: team battle, fast doubles, best of 3, atau aturan lain. Template bisa dipakai saat membuat turnamen baru."
        action={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Template aktif</p>
            <p className="display text-3xl leading-none text-white">{activeCount}/{templates.length}</p>
          </div>
        }
      />

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="surface h-fit p-5 lg:sticky lg:top-24">
          <div className="mb-4 flex items-center gap-2">
            <Settings2 className="size-4 text-neon" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Template baru</h2>
          </div>
          <CreateTournamentTemplateForm />
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="size-4 text-amber-300" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Daftar template</h2>
            </div>
            <p className="text-[11px] text-zinc-500">{templates.length} template</p>
          </div>

          {templates.length > 0 ? (
            templates.map((template) => {
              const slots = parseTeamFormat(template.team_format);
              const quota = teamFormatQuota(slots);
              return (
                <div key={template.id} className="surface flex flex-wrap items-center gap-3 p-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-black/30 text-neon">
                    <Trophy className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={cn("truncate text-sm font-bold", template.active ? "text-white" : "text-zinc-500 line-through")}>
                        {template.name}
                      </p>
                      <span className="rounded-full bg-neon/10 px-2 py-0.5 text-[9px] font-bold uppercase text-neon">
                        {TOURNAMENT_FORMAT_LABELS[template.format]}
                      </span>
                      {!template.active && (
                        <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[9px] font-bold uppercase text-rose-300">
                          Nonaktif
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[10px] text-zinc-500">
                      {slots.length > 0
                        ? `${quota.total} pemain/tim · ${quota.male} putra + ${quota.female} putri`
                        : `Team ${template.team_size}`}
                      {" · "}Best of {template.best_of} · {template.points_to_win} poin · maks {template.max_participants}
                    </p>
                    {slots.length > 0 && (
                      <p className="mt-1 line-clamp-2 text-[10px] text-zinc-600">{describeTeamFormat(slots)}</p>
                    )}
                    {template.description && (
                      <p className="mt-1 line-clamp-2 text-[10px] text-zinc-600">{template.description}</p>
                    )}
                  </div>
                  <form action={toggleTournamentTemplateAction}>
                    <input type="hidden" name="templateId" value={template.id} />
                    <ConfirmSubmit
                      message={`${template.active ? "Nonaktifkan" : "Aktifkan"} template ${template.name}?`}
                      className={buttonStyles.subtle}
                    >
                      <Power className="size-3.5" /> {template.active ? "Nonaktifkan" : "Aktifkan"}
                    </ConfirmSubmit>
                  </form>
                </div>
              );
            })
          ) : (
            <EmptyState
              icon={<Trophy className="size-5" />}
              title="Belum ada template"
              description="Buat template pertama menggunakan form di samping."
            />
          )}
        </section>
      </div>
    </div>
  );
}
