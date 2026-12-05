import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Crown,
  Dices,
  Medal,
  Settings2,
  ShieldCheck,
  Swords,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { RecordMatchForm } from "@/components/admin/forms";
import { TeamRandomizer } from "@/components/admin/team-randomizer";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { MatchRow } from "@/components/match-card";
import { Alert, buttonStyles } from "@/components/ui";
import {
  addTournamentParticipantAction,
  addTournamentTeamMemberAction,
  createTournamentTeamAction,
  deleteTournamentTeamAction,
  recordTeamMatchAction,
  removeTournamentParticipantAction,
  removeTournamentTeamMemberAction,
  setChampionNoteAction,
  setTournamentStatusAction,
} from "@/lib/actions/admin";
import {
  getApprovedUsers,
  getTeamMatches,
  getTeamStandings,
  getTournament,
  getTournamentMatches,
  getTournamentParticipants,
  getTournamentStandings,
  getTournamentTeamMembers,
  getTournamentTeams,
} from "@/lib/queries";
import { TeamMatchRow } from "@/components/team-match-row";
import { parseTeamFormat } from "@/lib/team-format";
import { TOURNAMENT_FORMAT_LABELS, TOURNAMENT_STATUS_LABELS, TOURNAMENT_TYPE_LABELS } from "@/lib/tiers";
import { cn, formatDateRange } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelola Turnamen" };

const STATUS_STYLES: Record<string, string> = {
  registration: "bg-neon/15 text-neon border-neon/30",
  ongoing: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  completed: "bg-white/5 text-zinc-400 border-white/10",
  draft: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  cancelled: "bg-rose-500/15 text-rose-300 border-rose-400/30",
};

export default async function AdminTournamentDetailPage({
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

  const isTeam = tournament.format === "team";
  const participants = isTeam ? [] : getTournamentParticipants(tournament.id);
  const standings = isTeam ? [] : getTournamentStandings(tournament.id);
  const matches = isTeam ? [] : getTournamentMatches(tournament.id);
  const teams = isTeam ? getTournamentTeams(tournament.id) : [];
  const teamMembers = isTeam ? getTournamentTeamMembers(tournament.id) : [];
  const teamMatches = isTeam ? getTeamMatches(tournament.id) : [];
  const teamStandings = isTeam ? getTeamStandings(tournament.id) : [];
  const teamFormatSlots = isTeam ? parseTeamFormat(tournament.team_format) : [];
  const allUsers = getApprovedUsers();
  const participantIds = new Set(participants.map((player) => player.id));
  const addable = allUsers.filter((user) => !participantIds.has(user.id));
  const teamMemberIds = new Set(teamMembers.map((member) => member.id));
  const addableTeamMembers = allUsers.filter((user) => !teamMemberIds.has(user.id));
  const matchPlayers = participants.map((player) => ({ id: player.id, name: player.name, mmr: player.mmr }));

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/tournaments" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-white">
          <ArrowLeft className="size-4" /> Semua turnamen
        </Link>
        <Link href={`/tournaments/${tournament.id}`} className="text-xs font-semibold text-zinc-400 hover:text-neon">
          Lihat halaman publik →
        </Link>
      </div>

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <section className="surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                {TOURNAMENT_TYPE_LABELS[tournament.type]}
              </span>
              <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider", STATUS_STYLES[tournament.status])}>
                {TOURNAMENT_STATUS_LABELS[tournament.status]}
              </span>
              <span className="text-[10px] text-zinc-500">{TOURNAMENT_FORMAT_LABELS[tournament.format]}</span>
            </div>
            <h1 className="display mt-3 text-4xl leading-none text-white sm:text-5xl">{tournament.name}</h1>
            <p className="mt-2 text-xs text-zinc-400">
              {formatDateRange(tournament.start_date, tournament.end_date)} · {tournament.venue || "Venue TBA"}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {tournament.participant_count}/{tournament.max_participants} peserta · {matches.length} match tercatat
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["registration", "ongoing", "completed"] as const).map((status) => (
              <form key={status} action={setTournamentStatusAction}>
                <input type="hidden" name="tournamentId" value={tournament.id} />
                <input type="hidden" name="status" value={status} />
                <button
                  type="submit"
                  disabled={tournament.status === status}
                  className={cn(
                    tournament.status === status ? buttonStyles.primary : buttonStyles.dark,
                    "px-3 py-1.5 text-[11px]",
                  )}
                >
                  {TOURNAMENT_STATUS_LABELS[status]}
                </button>
              </form>
            ))}
            <form action={setTournamentStatusAction}>
              <input type="hidden" name="tournamentId" value={tournament.id} />
              <input type="hidden" name="status" value="cancelled" />
              <ConfirmSubmit
                message="Batalkan turnamen ini?"
                className={cn(buttonStyles.danger, "px-3 py-1.5 text-[11px]")}
              >
                <XCircle className="size-3.5" /> Batalkan
              </ConfirmSubmit>
            </form>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          {isTeam ? (
            <>
              <section className="surface p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Dices className="size-4 text-neon" />
                    <h2 className="text-sm font-bold uppercase tracking-wider text-white">Randomize tim</h2>
                  </div>
                  <span className="rounded-full bg-neon/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-neon">
                    Auto balancing MMR
                  </span>
                </div>
                <TeamRandomizer
                  tournamentId={tournament.id}
                  teamSize={tournament.team_size}
                  initialFormat={teamFormatSlots}
                  players={allUsers}
                  currentTeams={teams.length}
                  maxTeams={tournament.max_participants}
                  teamMatchCount={teamMatches.length}
                />
              </section>

              <section className="surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="size-4 text-neon" />
                    <h2 className="text-sm font-bold uppercase tracking-wider text-white">Tim & anggota</h2>
                  </div>
                  <span className="text-xs text-zinc-500">{teams.length} tim · {tournament.team_size} pemain/tim</span>
                </div>

              {teams.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {teams.map((team) => {
                    const members = teamMembers.filter((member) => member.team_id === team.id);
                    return (
                      <div key={team.id} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-white">{team.name}</p>
                            <p className="text-[10px] text-zinc-500">{members.length}/{tournament.team_size} pemain</p>
                          </div>
                          <form action={deleteTournamentTeamAction}>
                            <input type="hidden" name="tournamentId" value={tournament.id} />
                            <input type="hidden" name="teamId" value={team.id} />
                            <ConfirmSubmit
                              message={`Hapus tim ${team.name}?`}
                              className="grid size-7 place-items-center rounded-full text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-300"
                            >
                              <Trash2 className="size-3.5" />
                            </ConfirmSubmit>
                          </form>
                        </div>

                        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                          {members.map((member) => (
                            <div key={member.membership_id} className="flex items-center gap-2 rounded-lg border border-white/5 bg-black/20 p-2">
                              <Avatar name={member.name} color={member.avatar_color} size="xs" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[11px] font-semibold text-white">{member.name}</p>
                                <p className="text-[9px] text-zinc-500">{member.mmr} MMR</p>
                              </div>
                              <form action={removeTournamentTeamMemberAction}>
                                <input type="hidden" name="tournamentId" value={tournament.id} />
                                <input type="hidden" name="memberId" value={member.membership_id} />
                                <button
                                  type="submit"
                                  className="grid size-6 place-items-center rounded-full text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-300"
                                  title="Keluarkan dari tim"
                                >
                                  <Trash2 className="size-3" />
                                </button>
                              </form>
                            </div>
                          ))}
                        </div>

                        {members.length < tournament.team_size && addableTeamMembers.length > 0 && (
                          <form action={addTournamentTeamMemberAction} className="mt-2 flex items-end gap-2">
                            <input type="hidden" name="tournamentId" value={tournament.id} />
                            <input type="hidden" name="teamId" value={team.id} />
                            <div className="min-w-0 flex-1">
                              <select name="userId" className="field py-2 text-xs" required>
                                <option value="">Tambah anggota ke tim...</option>
                                {addableTeamMembers.map((user) => (
                                  <option key={user.id} value={user.id}>{user.name}</option>
                                ))}
                              </select>
                            </div>
                            <button type="submit" className={buttonStyles.dark}>
                              <UserPlus className="size-3.5" /> Tambah
                            </button>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-zinc-600">
                  Belum ada tim. Buat tim pertama di bawah.
                </p>
              )}

              <form action={createTournamentTeamAction} className="mt-4 flex flex-wrap items-end gap-2 rounded-xl border border-white/5 bg-black/20 p-3">
                <input type="hidden" name="tournamentId" value={tournament.id} />
                <div className="min-w-0 flex-1">
                  <label htmlFor="team-name" className="label">Tim baru</label>
                  <input id="team-name" name="name" required placeholder="Smash A" className="field text-xs" />
                </div>
                <div className="w-20">
                  <label htmlFor="team-seed" className="label">Seed</label>
                  <input id="team-seed" name="seed" type="number" min={1} max={99} className="field text-xs" />
                </div>
                <button type="submit" className={buttonStyles.primary}>
                  <UserPlus className="size-3.5" /> Buat tim
                </button>
              </form>
              </section>
            </>
          ) : (
            <section className="surface p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-neon" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-white">Peserta</h2>
                </div>
                <span className="text-xs text-zinc-500">{participants.length} terdaftar</span>
              </div>

              {participants.length > 0 ? (
                <div className="mt-4 grid gap-1.5 sm:grid-cols-2">
                  {participants.map((player) => (
                    <div key={player.id} className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                      <Avatar name={player.name} color={player.avatar_color} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-white">{player.name}</p>
                        <p className="text-[10px] text-zinc-500">{player.mmr} MMR</p>
                      </div>
                      <form action={removeTournamentParticipantAction}>
                        <input type="hidden" name="tournamentId" value={tournament.id} />
                        <input type="hidden" name="userId" value={player.id} />
                        <ConfirmSubmit
                          message={`Hapus ${player.name} dari turnamen?`}
                          className="grid size-7 place-items-center rounded-full text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-300"
                        >
                          <Trash2 className="size-3.5" />
                        </ConfirmSubmit>
                      </form>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-zinc-600">
                  Belum ada peserta.
                </p>
              )}

              {addable.length > 0 && (
                <form action={addTournamentParticipantAction} className="mt-4 flex flex-wrap items-end gap-2 rounded-xl border border-white/5 bg-black/20 p-3">
                  <input type="hidden" name="tournamentId" value={tournament.id} />
                  <div className="min-w-0 flex-1">
                    <label htmlFor="participant" className="label">Tambah peserta manual</label>
                    <select id="participant" name="userId" className="field text-xs" required>
                      <option value="">Pilih anggota...</option>
                      {addable.map((user) => (
                        <option key={user.id} value={user.id}>{user.name}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className={buttonStyles.dark}>
                    <UserPlus className="size-3.5" /> Tambah
                  </button>
                </form>
              )}
            </section>
          )}

          <section className="surface p-5">
            <div className="flex items-center gap-2">
              <Medal className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                Klasemen {isTeam ? "tim" : ""}
              </h2>
            </div>
            {isTeam ? (
              teamStandings.length > 0 ? (
                <div className="mt-4 overflow-hidden rounded-xl border border-white/5">
                  <div className="grid grid-cols-[2rem_minmax(0,1fr)_3rem_4rem] gap-2 bg-white/[0.03] px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                    <span>#</span><span>Tim</span><span className="text-center">M</span><span className="text-right">W–L</span>
                  </div>
                  <div className="divide-y divide-white/5">
                    {teamStandings.map((standing, index) => (
                      <div key={standing.teamId} className="grid grid-cols-[2rem_minmax(0,1fr)_3rem_4rem] items-center gap-2 px-3 py-2">
                        <span className={cn("display text-center text-lg", index === 0 ? "text-amber-300" : "text-zinc-600")}>{index + 1}</span>
                        <span className="truncate text-xs font-semibold text-white">{standing.name}</span>
                        <span className="text-center text-xs text-zinc-400">{standing.played}</span>
                        <span className="text-right font-mono text-[11px] text-zinc-400">{standing.wins}–{standing.losses}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-4 py-6 text-center text-xs text-zinc-600">Belum ada tim / hasil.</p>
              )
            ) : standings.length > 0 ? (
              <div className="mt-4 overflow-hidden rounded-xl border border-white/5">
                <div className="grid grid-cols-[2rem_minmax(0,1fr)_3rem_4rem_4rem] gap-2 bg-white/[0.03] px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                  <span>#</span><span>Pemain</span><span className="text-center">M</span><span className="text-center">W–L</span><span className="text-right">Diff</span>
                </div>
                <div className="divide-y divide-white/5">
                  {standings.map((standing, index) => (
                    <div key={standing.userId} className="grid grid-cols-[2rem_minmax(0,1fr)_3rem_4rem_4rem] items-center gap-2 px-3 py-2">
                      <span className={cn("display text-center text-lg", index === 0 ? "text-amber-300" : "text-zinc-600")}>{index + 1}</span>
                      <span className="truncate text-xs font-semibold text-white">{standing.name}</span>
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
              <p className="mt-4 py-6 text-center text-xs text-zinc-600">Belum ada peserta.</p>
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
                <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-zinc-600">
                  Belum ada hasil team match.
                </p>
              )
            ) : matches.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {matches.map((match) => (
                  <MatchRow key={match.id} match={match} />
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-zinc-600">
                Belum ada hasil match.
              </p>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className="surface p-5">
            <div className="mb-4 flex items-center gap-2">
              <Trophy className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                {isTeam ? "Catat hasil tim" : "Catat match"}
              </h2>
            </div>
            {isTeam ? (
              teams.length >= 2 ? (
                <form action={recordTeamMatchAction} className="space-y-3">
                  <input type="hidden" name="tournamentId" value={tournament.id} />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="team1" className="label">Tim 1</label>
                      <select id="team1" name="team1Id" required className="field text-xs">
                        <option value="">Pilih tim...</option>
                        {teams.map((team) => (
                          <option key={team.id} value={team.id}>{team.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="team2" className="label">Tim 2</label>
                      <select id="team2" name="team2Id" required className="field text-xs">
                        <option value="">Pilih tim...</option>
                        {teams.map((team) => (
                          <option key={team.id} value={team.id}>{team.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="score1" className="label">Skor tim 1</label>
                      <input id="score1" name="score1" type="number" min={0} max={99} required defaultValue={21} className="field" />
                    </div>
                    <div>
                      <label htmlFor="score2" className="label">Skor tim 2</label>
                      <input id="score2" name="score2" type="number" min={0} max={99} required defaultValue={18} className="field" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="team-note" className="label">Catatan (opsional)</label>
                    <input id="team-note" name="note" maxLength={200} placeholder="Final team battle" className="field text-xs" />
                  </div>
                  <button type="submit" className={cn(buttonStyles.primary, "w-full")}>
                    <Trophy className="size-4" /> Simpan hasil tim
                  </button>
                  <p className="text-[10px] leading-relaxed text-zinc-600">
                    Skor team match dihitung untuk klasemen tim. Untuk format best of {tournament.best_of}, catat skor akhir seri.
                  </p>
                </form>
              ) : (
                <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-zinc-600">
                  Buat minimal 2 tim dulu untuk mencatat hasil.
                </p>
              )
            ) : (
              <RecordMatchForm tournamentId={tournament.id} players={matchPlayers} title="Hasil match turnamen" />
            )}
          </section>

          <section className="surface-soft p-5">
            <div className="flex items-center gap-2">
              <Crown className="size-4 text-amber-300" />
              <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-300">Catatan juara</h2>
            </div>
            <form action={setChampionNoteAction} className="mt-3 space-y-3">
              <input type="hidden" name="tournamentId" value={tournament.id} />
              <textarea
                name="championNote"
                rows={3}
                defaultValue={tournament.champion_note}
                placeholder="Contoh: Juara 1 — Budi & Rizky. Final dramatis 21-19, 18-21, 21-17."
                className="field resize-none text-xs"
              />
              <button type="submit" className={cn(buttonStyles.dark, "w-full text-xs")}>
                Simpan catatan
              </button>
            </form>
          </section>

          <section className="surface-soft p-5">
            <div className="flex items-center gap-2">
              <Settings2 className="size-4 text-zinc-400" />
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">Info turnamen</p>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <p className="flex justify-between text-zinc-500"><span>Entry fee</span><span className="text-white">{tournament.entry_points} poin</span></p>
              <p className="flex justify-between text-zinc-500"><span>Format</span><span className="text-white">{TOURNAMENT_FORMAT_LABELS[tournament.format]}</span></p>
              {isTeam && (
                <>
                  <p className="flex justify-between text-zinc-500"><span>Pemain/tim</span><span className="text-white">{tournament.team_size}</span></p>
                  <p className="flex justify-between text-zinc-500"><span>Best of</span><span className="text-white">{tournament.best_of}</span></p>
                  <p className="flex justify-between text-zinc-500"><span>Poin menang</span><span className="text-white">{tournament.points_to_win}</span></p>
                </>
              )}
              <p className="flex justify-between text-zinc-500">
                <span>Maks {isTeam ? "tim" : "peserta"}</span>
                <span className="text-white">{tournament.max_participants}</span>
              </p>
              <p className="flex justify-between text-zinc-500">
                <span>Match</span>
                <span className="text-white">{isTeam ? teamMatches.length : matches.length}</span>
              </p>
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-zinc-600">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" /> Match turnamen otomatis memengaruhi MMR dan poin anggota.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
