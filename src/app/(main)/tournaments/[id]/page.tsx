import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarRange,
  CheckCircle2,
  Crown,
  Info,
  MapPin,
  Medal,
  Settings2,
  ShieldCheck,
  Swords,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { MatchRow } from "@/components/match-card";
import { TeamMatchRow } from "@/components/team-match-row";
import { Alert, buttonStyles } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { registerTournamentAction, unregisterTournamentAction } from "@/lib/actions/member";
import {
  getTeamMatches,
  getTeamStandings,
  getTournament,
  getTournamentMatches,
  getTournamentParticipants,
  getTournamentStandings,
  getTournamentTeamMembers,
  getTournamentTeams,
} from "@/lib/queries";
import { parseTeamFormat, TEAM_SLOT_TYPE_LABELS, teamFormatQuota } from "@/lib/team-format";
import { TOURNAMENT_FORMAT_LABELS, TOURNAMENT_STATUS_LABELS, TOURNAMENT_TYPE_LABELS } from "@/lib/tiers";
import { cn, formatDateRange, formatPoints } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail Turnamen" };

const STATUS_STYLES: Record<string, string> = {
  registration: "bg-neon/15 text-neon border-neon/30",
  ongoing: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  completed: "bg-white/5 text-zinc-400 border-white/10",
  draft: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  cancelled: "bg-rose-500/15 text-rose-300 border-rose-400/30",
};

export default async function TournamentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { id } = await params;
  const { ok, error } = await searchParams;
  const tournament = getTournament(Number(id));
  if (!tournament) notFound();

  const user = await getCurrentUser();
  const isTeam = tournament.format === "team";
  const participants = isTeam ? [] : getTournamentParticipants(tournament.id);
  const standings = isTeam ? [] : getTournamentStandings(tournament.id);
  const matches = isTeam ? [] : getTournamentMatches(tournament.id);
  const teams = isTeam ? getTournamentTeams(tournament.id) : [];
  const teamMembers = isTeam ? getTournamentTeamMembers(tournament.id) : [];
  const teamMatches = isTeam ? getTeamMatches(tournament.id) : [];
  const teamStandings = isTeam ? getTeamStandings(tournament.id) : [];
  const teamFormat = isTeam ? parseTeamFormat(tournament.team_format) : [];
  const teamQuota = teamFormatQuota(teamFormat);
  const isRegistered = user ? participants.some((player) => player.id === user.id) : false;
  const full = tournament.participant_count >= tournament.max_participants;
  const championName = isTeam ? teamStandings[0]?.name : standings[0]?.name;
  const top3 = standings.slice(0, 3);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/tournaments" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-white">
          <ArrowLeft className="size-4" /> Semua turnamen
        </Link>
        {user?.role === "admin" && (
          <Link href={`/admin/tournaments/${tournament.id}`} className={buttonStyles.dark}>
            <Settings2 className="size-4" /> Kelola turnamen
          </Link>
        )}
      </div>

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-panel via-[#07100b] to-[#040906] p-6 sm:p-9">
        <div className="court-lines pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-neon/10 blur-[90px]" />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-300">
              <Trophy className="size-3 text-neon" /> {TOURNAMENT_TYPE_LABELS[tournament.type]}
            </span>
            <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide", STATUS_STYLES[tournament.status])}>
              {TOURNAMENT_STATUS_LABELS[tournament.status]}
            </span>
            {tournament.status === "completed" && championName && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-300">
                <Crown className="size-3" /> Juara: {championName}
              </span>
            )}
          </div>

          <h1 className="display mt-4 text-4xl leading-[0.92] text-white sm:text-6xl">{tournament.name}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
            {tournament.description || "Turnamen komunitas Smash Club. Daftar, bertanding, dan rebut gelar juara."}
          </p>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <CalendarRange className="size-4 text-neon" /> {formatDateRange(tournament.start_date, tournament.end_date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-neon" /> {tournament.venue || "Venue TBA"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4 text-neon" /> {tournament.participant_count}/{tournament.max_participants}{" "}
              {isTeam ? "tim" : "peserta"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Swords className="size-4 text-neon" /> {TOURNAMENT_FORMAT_LABELS[tournament.format]}
              {isTeam && ` ${tournament.team_size}v${tournament.team_size}`}
            </span>
            {isTeam && (
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                Best of {tournament.best_of} · {tournament.points_to_win} poin
              </span>
            )}
          </div>
        </div>
      </section>

      {tournament.champion_note && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4">
          <Crown className="mt-0.5 size-5 shrink-0 text-amber-300" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Catatan juara</p>
            <p className="mt-0.5 text-sm text-zinc-300">{tournament.champion_note}</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-6">
          <section className="surface p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Medal className="size-4 text-neon" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                  Klasemen {isTeam ? "tim" : "turnamen"}
                </h2>
              </div>
              <span className="text-xs text-zinc-500">{isTeam ? teamMatches.length : matches.length} match</span>
            </div>

            {isTeam ? (
              teamStandings.length > 0 ? (
                <div className="mt-4 overflow-hidden rounded-xl border border-white/5">
                  <div className="grid grid-cols-[2rem_minmax(0,1fr)_3rem_4rem_4rem] gap-2 bg-white/[0.03] px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                    <span>#</span><span>Tim</span><span className="text-center">M</span><span className="text-center">W–L</span><span className="text-right">Diff</span>
                  </div>
                  <div className="divide-y divide-white/5">
                    {teamStandings.map((standing, index) => (
                      <div key={standing.teamId} className="grid grid-cols-[2rem_minmax(0,1fr)_3rem_4rem_4rem] items-center gap-2 px-3 py-2.5">
                        <span className={cn("display text-center text-lg", index === 0 ? "text-amber-300" : "text-zinc-600")}>{index + 1}</span>
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="truncate text-xs font-bold text-white">{standing.name}</span>
                          {index === 0 && teamMatches.length > 0 && <Crown className="size-3 shrink-0 text-amber-300" />}
                        </div>
                        <span className="text-center text-xs text-zinc-400">{standing.played}</span>
                        <span className="text-center font-mono text-[11px] text-zinc-400">{standing.wins}–{standing.losses}</span>
                        <span className={cn("text-right font-mono text-[11px]", standing.diff > 0 ? "text-emerald-400" : standing.diff < 0 ? "text-rose-400" : "text-zinc-500")}>
                          {standing.diff > 0 ? "+" : ""}{standing.diff}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-sm text-zinc-600">
                  Belum ada tim. Admin akan menyiapkan tim peserta.
                </p>
              )
            ) : standings.length > 0 ? (
              <div className="mt-4 overflow-hidden rounded-xl border border-white/5">
                <div className="grid grid-cols-[2rem_minmax(0,1fr)_3rem_4.5rem_4rem] gap-2 bg-white/[0.03] px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-zinc-500 sm:grid-cols-[2.5rem_minmax(0,1fr)_3rem_4rem_3.5rem_4.5rem_4rem]">
                  <span>#</span>
                  <span>Pemain</span>
                  <span className="text-center">M</span>
                  <span className="hidden text-center sm:block">W–L</span>
                  <span className="text-center">Diff</span>
                  <span className="hidden text-right sm:block">Poin</span>
                  <span className="text-right">MMR</span>
                </div>
                <div className="divide-y divide-white/5">
                  {standings.map((standing, index) => (
                    <Link
                      key={standing.userId}
                      href={`/players/${standing.userId}`}
                      className="group grid grid-cols-[2rem_minmax(0,1fr)_3rem_4.5rem_4rem] items-center gap-2 px-3 py-2.5 transition hover:bg-white/[0.03] sm:grid-cols-[2.5rem_minmax(0,1fr)_3rem_4rem_3.5rem_4.5rem_4rem]"
                    >
                      <span className={cn("display text-center text-lg", index === 0 ? "text-amber-300" : "text-zinc-600")}>
                        {index + 1}
                      </span>
                      <div className="flex min-w-0 items-center gap-2">
                        <Avatar name={standing.name} color={standing.avatar_color} size="xs" />
                        <span className="truncate text-xs font-bold text-white group-hover:text-neon">
                          {standing.name}
                        </span>
                        {index === 0 && matches.length > 0 && <Crown className="size-3 shrink-0 text-amber-300" />}
                      </div>
                      <span className="text-center text-xs text-zinc-400">{standing.played}</span>
                      <span className="hidden text-center font-mono text-[11px] text-zinc-400 sm:block">
                        {standing.wins}–{standing.losses}
                      </span>
                      <span className={cn("text-center font-mono text-[11px]", standing.diff > 0 ? "text-emerald-400" : standing.diff < 0 ? "text-rose-400" : "text-zinc-500")}>
                        {standing.diff > 0 ? "+" : ""}
                        {standing.diff}
                      </span>
                      <span className="hidden text-right text-[11px] text-zinc-400 sm:block">{standing.pointsFor}</span>
                      <span className="text-right font-mono text-xs font-bold text-white">{standing.mmr}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-sm text-zinc-600">
                Belum ada peserta. Jadilah yang pertama mendaftar.
              </p>
            )}

            {!isTeam && top3.length > 0 && matches.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-2">
                {top3.map((standing, index) => (
                  <div key={standing.userId} className="rounded-xl border border-white/5 bg-white/[0.03] p-3 text-center">
                    <p className="text-lg">{["🥇", "🥈", "🥉"][index]}</p>
                    <p className="mt-1 truncate text-[11px] font-bold text-white">{standing.name}</p>
                    <p className="text-[9px] text-zinc-500">{standing.wins} win · {standing.mmr} MMR</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="surface p-5">
            <div className="flex items-center gap-2">
              <Swords className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Hasil pertandingan</h2>
              <span className="text-xs text-zinc-500">({isTeam ? teamMatches.length : matches.length})</span>
            </div>
            {isTeam ? (
              teamMatches.length > 0 ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {teamMatches.map((match) => (
                    <TeamMatchRow key={match.id} match={match} />
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-sm text-zinc-600">
                  Hasil team match akan muncul di sini.
                </p>
              )
            ) : matches.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {matches.map((match) => (
                  <MatchRow key={match.id} match={match} />
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-sm text-zinc-600">
                Hasil match turnamen akan muncul di sini.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="surface p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">Status pendaftaran</p>

            {tournament.status === "registration" ? (
              <>
                <p className="display mt-1 text-4xl leading-none text-white">
                  {tournament.participant_count}
                  <span className="text-lg text-zinc-500">/{tournament.max_participants}</span>
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-neon"
                    style={{ width: `${Math.min(100, (tournament.participant_count / tournament.max_participants) * 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-zinc-500">
                  {isTeam
                    ? `${tournament.participant_count} tim terdaftar · ${tournament.team_size} pemain per tim.`
                    : tournament.entry_points > 0
                      ? `Entry fee ${formatPoints(tournament.entry_points)} poin (non-refundable).`
                      : "Gratis untuk semua anggota aktif."}
                </p>

                <div className="mt-4">
                  {isTeam ? (
                    <div className="rounded-xl border border-sky-400/20 bg-sky-400/10 px-3 py-2.5 text-xs leading-relaxed text-sky-200/80">
                      <ShieldCheck className="mb-1 size-4" /> Pendaftaran tim dikelola admin klub. Hubungi admin
                      untuk mendaftarkan tim.
                    </div>
                  ) : !user ? (
                    <Link href={`/login?next=/tournaments/${tournament.id}`} className={cn(buttonStyles.primary, "w-full")}>
                      Masuk untuk daftar
                    </Link>
                  ) : isRegistered ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-200">
                        <CheckCircle2 className="size-4" /> Kamu terdaftar di turnamen ini
                      </div>
                      <form action={unregisterTournamentAction}>
                        <input type="hidden" name="tournamentId" value={tournament.id} />
                        <button type="submit" className={cn(buttonStyles.danger, "w-full")}>
                          <XCircle className="size-4" /> Batalkan pendaftaran
                        </button>
                      </form>
                    </div>
                  ) : full ? (
                    <div className="rounded-xl border border-amber-400/20 bg-amber-400/10 px-3 py-2.5 text-center text-xs font-semibold text-amber-200">
                      Slot turnamen sudah penuh
                    </div>
                  ) : (
                    <form action={registerTournamentAction}>
                      <input type="hidden" name="tournamentId" value={tournament.id} />
                      <button type="submit" className={cn(buttonStyles.primary, "w-full")}>
                        Daftar turnamen
                      </button>
                    </form>
                  )}
                </div>
              </>
            ) : (
              <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs leading-relaxed text-zinc-400">
                {tournament.status === "completed"
                  ? "Turnamen sudah selesai. Lihat klasemen akhir dan hasil pertandingan."
                  : tournament.status === "ongoing"
                    ? "Turnamen sedang berlangsung. Hasil match diperbarui oleh admin."
                    : "Pendaftaran belum dibuka untuk turnamen ini."}
              </div>
            )}
          </div>

          <div className="surface-soft p-5">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-neon" />
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">
                {isTeam ? "Tim" : "Peserta"}{" "}
                <span className="text-zinc-500">({isTeam ? teams.length : participants.length})</span>
              </p>
            </div>
            {isTeam ? (
              teams.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {teams.map((team) => {
                    const members = teamMembers.filter((member) => member.team_id === team.id);
                    return (
                      <div key={team.id} className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-bold text-white">{team.name}</p>
                          <span className="text-[9px] text-zinc-500">{members.length}/{tournament.team_size}</span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {members.map((member) => (
                            <Link
                              key={member.id}
                              href={`/players/${member.id}`}
                              className="inline-flex items-center gap-1 rounded-full bg-white/5 py-0.5 pl-0.5 pr-2 text-[9px] text-zinc-300 hover:text-neon"
                            >
                              <Avatar name={member.name} color={member.avatar_color} size="xs" />
                              {member.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 text-xs text-zinc-600">Belum ada tim terdaftar.</p>
              )
            ) : participants.length > 0 ? (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {participants.map((player) => (
                  <Link
                    key={player.id}
                    href={`/players/${player.id}`}
                    className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] p-2 transition hover:border-neon/30"
                  >
                    <Avatar name={player.name} color={player.avatar_color} size="xs" />
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-bold text-white">{player.name}</p>
                      <p className="text-[9px] text-zinc-500">{player.mmr} MMR</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-zinc-600">Belum ada peserta terdaftar.</p>
            )}
          </div>

          <div className="surface-soft p-5">
            <div className="flex items-center gap-2">
              <Info className="size-4 text-neon" />
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">Info format</p>
            </div>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Format</dt>
                <dd className="font-semibold text-zinc-200">{TOURNAMENT_FORMAT_LABELS[tournament.format]}</dd>
              </div>
              {isTeam && (
                <>
                  <div className="flex justify-between gap-3">
                    <dt className="text-zinc-500">Pemain / tim</dt>
                    <dd className="font-semibold text-zinc-200">{tournament.team_size}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-zinc-500">Best of</dt>
                    <dd className="font-semibold text-zinc-200">{tournament.best_of}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-zinc-500">Poin menang</dt>
                    <dd className="font-semibold text-zinc-200">{tournament.points_to_win}</dd>
                  </div>
                </>
              )}
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Maks {isTeam ? "tim" : "peserta"}</dt>
                <dd className="font-semibold text-zinc-200">{tournament.max_participants}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Entry fee</dt>
                <dd className="font-semibold text-zinc-200">
                  {tournament.entry_points > 0 ? `${formatPoints(tournament.entry_points)} poin` : "Gratis"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Status</dt>
                <dd className="font-semibold text-zinc-200">{TOURNAMENT_STATUS_LABELS[tournament.status]}</dd>
              </div>
            </dl>
            {isTeam && teamFormat.length > 0 && (
              <div className="mt-4 border-t border-white/5 pt-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">
                  Susunan {teamFormat.length} match
                </p>
                <div className="mt-2 space-y-1.5">
                  {teamFormat.map((slot, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-2 py-1.5 text-[10px]"
                    >
                      <span className="truncate text-zinc-300">{slot.label}</span>
                      <span className="shrink-0 text-zinc-500">
                        {TEAM_SLOT_TYPE_LABELS[slot.type]}
                        {slot.level ? ` · ${slot.level}` : ""}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[10px] leading-relaxed text-zinc-600">
                  {teamQuota.male} putra + {teamQuota.female} putri = {teamQuota.total} pemain per tim.
                </p>
              </div>
            )}
            <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-zinc-600">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
              {isTeam
                ? "Team match dihitung ke klasemen tim; MMR individu tidak berubah dari hasil team match."
                : "Setiap match turnamen tetap dihitung ke MMR dan poin."}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
