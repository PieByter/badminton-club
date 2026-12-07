import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  ListOrdered,
  LayoutGrid,
  MapPin,
  Package,
  Settings2,
  ShieldCheck,
  Swords,
  Users,
  XCircle,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { MatchRow } from "@/components/match-card";
import { PetJungle, type PetRacer } from "@/components/pet-jungle";
import { Alert, buttonStyles } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { isFlyingPet } from "@/lib/pets";
import { joinSessionAction, leaveSessionAction } from "@/lib/actions/member";
import {
  getEquippedCosmeticsForUsers,
  getSession,
  getSessionCourtAssignments,
  getSessionExpenses,
  getSessionMatches,
  getSessionRounds,
  getUserSessionFine,
} from "@/lib/queries";
import { FINE_STATUS_LABELS } from "@/lib/fines";
import { getGameNumberMap } from "@/lib/session-games";
import { LEVEL_LABELS, SESSION_STATUS_LABELS } from "@/lib/tiers";
import { cn, dateParts, formatDate, formatRupiah, formatTime, relativeDay } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail Sesi" };

export default async function SessionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { id } = await params;
  const { ok, error } = await searchParams;
  const session = getSession(Number(id));
  if (!session) notFound();

  const user = await getCurrentUser();
  const matches = getSessionMatches(session.id);
  const expenses = getSessionExpenses(session.id);
  const totalExpense = expenses.reduce((sum, expense) => sum + expense.total_cost, 0);
  const shuttleCount = expenses
    .filter((expense) => expense.kind === "shuttlecock")
    .reduce((sum, expense) => sum + expense.quantity, 0);
  const costPerPlayer = Math.ceil(totalExpense / Math.max(1, session.joinedCount));
  const parts = dateParts(session.date);
  const joinedPlayers = session.players.filter((p) => p.status === "joined" || p.status === "attended");
  const petCosmetics = getEquippedCosmeticsForUsers(joinedPlayers.map((player) => player.id));
  const courtAssignments = getSessionCourtAssignments(session.id);
  const rounds = getSessionRounds(session.id);
  const gameNumbers = getGameNumberMap(rounds, session.court_count);
  const totalGames = gameNumbers.size;
  const petRacers: PetRacer[] = joinedPlayers.flatMap((player) => {
    const pet = petCosmetics.get(player.id)?.pet;
    if (!pet) return [];
    return [
      {
        id: player.id,
        name: player.name,
        avatarColor: player.avatar_color,
        pet: pet.payload,
        petName: pet.name,
        petVariant: pet.variant ?? 0,
        flying: isFlyingPet(pet.payload),
        isMe: player.id === user?.id,
      },
    ];
  });
  const waitlist = session.players.filter((p) => p.status === "waitlist");
  const myEntry = user ? session.players.find((p) => p.id === user.id) : undefined;
  const myFine = user ? getUserSessionFine(session.id, user.id) : null;
  const isFull = session.joinedCount >= session.capacity;
  const isOpen = session.status === "open";
  const canJoin = isOpen && session.date >= new Date().toISOString().slice(0, 10);
  const progress = Math.min(100, Math.round((session.joinedCount / session.capacity) * 100));

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/sessions" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-white">
          <ArrowLeft className="size-4" /> Kembali ke jadwal
        </Link>
        {user?.role === "admin" && (
          <Link href={`/admin/sessions/${session.id}`} className={buttonStyles.dark}>
            <Settings2 className="size-4" /> Kelola sesi ini
          </Link>
        )}
      </div>

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      {myFine && (
        <Alert tone={myFine.status === "paid" ? "success" : myFine.status === "waived" ? "info" : "error"}>
          Denda no-show sesi ini: <strong>{formatRupiah(myFine.amount)}</strong> ·{" "}
          {FINE_STATUS_LABELS[myFine.status]}.
          {myFine.status === "unpaid" && " Hubungi admin untuk menyelesaikan denda."}
        </Alert>
      )}

      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-panel via-[#07100b] to-[#040906] p-6 sm:p-9">
        <div className="court-lines pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-neon/10 blur-[90px]" />

        <div className="relative flex flex-wrap items-start gap-5">
          <div className="grid w-20 shrink-0 place-items-center rounded-3xl border border-white/10 bg-white/[0.04] py-3">
            <span className="display text-4xl leading-none text-white">{parts.day}</span>
            <span className="text-[11px] font-bold tracking-[0.2em] text-neon">{parts.month}</span>
            <span className="mt-1 text-[9px] uppercase tracking-wider text-zinc-500">{parts.weekday}</span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                  session.status === "open"
                    ? "bg-neon/15 text-neon"
                    : session.status === "cancelled"
                      ? "bg-rose-500/15 text-rose-300"
                      : "bg-white/5 text-zinc-400",
                )}
              >
                {SESSION_STATUS_LABELS[session.status]}
              </span>
              <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                {LEVEL_LABELS[session.level]}
              </span>
              <span className="text-xs font-semibold text-zinc-500">{relativeDay(session.date)}</span>
            </div>

            <h1 className="display mt-2 text-4xl leading-none text-white sm:text-6xl">{session.title}</h1>
            <p className="mt-2 text-sm text-zinc-400">{formatDate(session.date)}</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4 text-neon" /> {formatTime(session.start_time)}–{formatTime(session.end_time)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-neon" /> {session.venue}
                {session.court && ` · ${session.court}`}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-4 text-neon" /> {session.joinedCount}/{session.capacity} pemain
              </span>
            </div>
          </div>
        </div>

        {session.notes && (
          <p className="relative mt-5 max-w-2xl rounded-xl border border-white/5 bg-black/20 px-4 py-3 text-sm leading-relaxed text-zinc-400">
            {session.notes}
          </p>
        )}
      </section>

      <PetJungle racers={petRacers} sessionTitle={session.title} />

      {(rounds.length > 0 || courtAssignments.length > 0) && (
        <section className="surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <LayoutGrid className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                {rounds.length > 0 ? "Game session" : "Pembagian lapangan"}
              </h2>
            </div>
            <span className="text-xs text-zinc-500">
              {rounds.length > 0
                ? `${totalGames} game · ${rounds.length} slot · ${session.court_count} lapangan`
                : `${session.court_count} lapangan`}
            </span>
          </div>

          {rounds.length > 0 ? (
            <div className="mt-4 space-y-3">
              {rounds.map((round) => (
                <div key={round.id} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-zinc-400">
                        Babak {round.round_no}
                      </span>
                      <p className="text-xs font-semibold text-white">{round.label || `Babak ${round.round_no}`}</p>
                      {(round.start_time || round.end_time) && (
                        <span className="text-[10px] text-zinc-500">
                          {round.start_time || "—"}–{round.end_time || "—"}
                        </span>
                      )}
                    </div>
                    <span className="text-[9px] text-zinc-600">{round.assignments.length} pemain</span>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: session.court_count }, (_, index) => index + 1).map((courtNo) => {
                      const players = round.assignments.filter((assignment) => assignment.court_no === courtNo);
                      return (
                        <div key={courtNo} className="rounded-lg bg-black/20 p-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500">
                                Lapangan {courtNo}
                              </p>
                              {gameNumbers.has(`${round.id}-${courtNo}`) && (
                                <span className="rounded-full bg-sky-400/10 px-1 py-0.5 text-[7px] font-bold uppercase tracking-wide text-sky-300">
                                  Game {gameNumbers.get(`${round.id}-${courtNo}`)}
                                </span>
                              )}
                            </div>
                            <span className="text-[8px] text-zinc-600">{players.length}/4</span>
                          </div>
                          <div className="mt-1.5 space-y-1">
                            {players.length > 0 ? (
                              players.map((player) => (
                                <Link
                                  key={player.id}
                                  href={`/players/${player.user_id}`}
                                  className="flex items-center gap-1.5 rounded-md px-1 py-0.5 text-[10px] text-zinc-300 transition hover:text-neon"
                                >
                                  <Avatar name={player.user_name} color={player.avatar_color} size="xs" />
                                  <span className="min-w-0 flex-1 truncate">{player.user_name}</span>
                                </Link>
                              ))
                            ) : (
                              <p className="py-1 text-[9px] text-zinc-700">Belum diisi</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: session.court_count }, (_, index) => index + 1).map((courtNo) => {
                const players = courtAssignments.filter((assignment) => assignment.court_no === courtNo);
                return (
                  <div key={courtNo} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                        Lapangan {courtNo}
                      </p>
                      <span className="text-[9px] text-zinc-600">{players.length}/4</span>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {players.length > 0 ? (
                        players.map((player) => (
                          <Link
                            key={player.id}
                            href={`/players/${player.user_id}`}
                            className="flex items-center gap-2 rounded-lg bg-black/20 px-2 py-1.5 text-xs text-zinc-300 transition hover:text-neon"
                          >
                            <Avatar name={player.user_name} color={player.avatar_color} size="xs" />
                            <span className="min-w-0 flex-1 truncate font-semibold">{player.user_name}</span>
                            <span className="font-mono text-[9px] text-zinc-600">{player.mmr}</span>
                          </Link>
                        ))
                      ) : (
                        <p className="rounded-lg border border-dashed border-white/5 py-3 text-center text-[10px] text-zinc-600">
                          Belum diisi
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-6">
          <section className="surface p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListOrdered className="size-4 text-neon" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">List main</h2>
              </div>
              <span className="text-xs text-zinc-500">{session.joinedCount} joined</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {joinedPlayers.map((player) => (
                <Link
                  key={player.id}
                  href={`/players/${player.id}`}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-xl border border-white/5 bg-white/[0.03] p-2.5 transition hover:border-neon/30",
                    player.id === user?.id && "border-neon/30 bg-neon/5",
                  )}
                >
                  <Avatar name={player.name} color={player.avatar_color} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white group-hover:text-neon">{player.name}</p>
                    <p className="text-[10px] text-zinc-500">{player.mmr} MMR</p>
                  </div>
                  {player.id === user?.id && (
                    <span className="ml-auto text-[9px] font-bold uppercase text-neon">You</span>
                  )}
                </Link>
              ))}
              {joinedPlayers.length === 0 && (
                <p className="col-span-full py-6 text-center text-sm text-zinc-600">Belum ada yang join. Jadi yang pertama!</p>
              )}
            </div>

            {waitlist.length > 0 && (
              <>
                <div className="mt-5 flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">Waitlist</span>
                  <span className="text-[10px] text-zinc-500">({waitlist.length})</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {waitlist.map((player) => (
                    <span
                      key={player.id}
                      className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/5 py-1 pl-1 pr-3 text-xs text-amber-200"
                    >
                      <Avatar name={player.name} color={player.avatar_color} size="xs" />
                      {player.name}
                    </span>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="surface p-5">
            <div className="flex items-center gap-2">
              <Swords className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Hasil match</h2>
              <span className="text-xs text-zinc-500">({matches.length})</span>
            </div>
            {matches.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {matches.map((match) => (
                  <MatchRow key={match.id} match={match} />
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-sm text-zinc-600">
                Hasil match akan muncul di sini setelah admin mencatatnya.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="surface p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">Slot tersisa</p>
            <p className="display mt-1 text-5xl leading-none text-white">
              {Math.max(0, session.capacity - session.joinedCount)}
              <span className="text-lg text-zinc-500">/{session.capacity}</span>
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className={cn("h-full rounded-full", isFull ? "bg-amber-400" : "bg-neon")}
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-zinc-500">
              {isFull ? "Slot penuh — join masuk waitlist." : "Masih ada slot. Amankan sekarang."}
            </p>

            <div className="mt-5">
              {!user ? (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-zinc-400">Masuk sebagai anggota untuk join sesi ini.</p>
                  <Link href={`/login?next=/sessions/${session.id}`} className={cn(buttonStyles.primary, "w-full")}>
                    Masuk untuk join
                  </Link>
                  <Link href="/register" className="block text-center text-xs font-semibold text-zinc-500 hover:text-neon">
                    Belum punya akun? Daftar
                  </Link>
                </div>
              ) : myEntry && myEntry.status !== "cancelled" && canJoin ? (
                <div className="space-y-3">
                  <div
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold",
                      myEntry.status === "waitlist"
                        ? "border-amber-400/20 bg-amber-400/10 text-amber-200"
                        : "border-emerald-500/20 bg-emerald-500/10 text-emerald-200",
                    )}
                  >
                    {myEntry.status === "waitlist" ? (
                      <>
                        <ListOrdered className="size-4" /> Kamu di waitlist #{waitlist.findIndex((p) => p.id === user.id) + 1}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="size-4" /> Kamu terdaftar di sesi ini
                      </>
                    )}
                  </div>
                  <form action={leaveSessionAction}>
                    <input type="hidden" name="sessionId" value={session.id} />
                    <button type="submit" className={cn(buttonStyles.danger, "w-full")}>
                      <XCircle className="size-4" /> Batalkan join
                    </button>
                  </form>
                </div>
              ) : canJoin ? (
                <form action={joinSessionAction}>
                  <input type="hidden" name="sessionId" value={session.id} />
                  <button type="submit" className={cn(buttonStyles.primary, "w-full")}>
                    {isFull ? "Masuk waitlist" : "Join sesi ini"}
                  </button>
                </form>
              ) : (
                <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-center text-xs font-semibold text-zinc-500">
                  {session.status === "open" ? "Sesi sudah lewat" : `Sesi ${SESSION_STATUS_LABELS[session.status].toLowerCase()}`}
                </div>
              )}
            </div>
          </div>

          <div className="surface-soft p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">Info sesi</p>
            <dl className="mt-3 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-zinc-500">Tanggal</dt>
                <dd className="text-right font-semibold text-zinc-200">{formatDate(session.date)}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-zinc-500">Waktu</dt>
                <dd className="font-semibold text-zinc-200">
                  {formatTime(session.start_time)}–{formatTime(session.end_time)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-zinc-500">Venue</dt>
                <dd className="text-right font-semibold text-zinc-200">{session.venue}</dd>
              </div>
              {session.court && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-zinc-500">Court</dt>
                  <dd className="font-semibold text-zinc-200">{session.court}</dd>
                </div>
              )}
              {session.address && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-zinc-500">Alamat</dt>
                  <dd className="max-w-44 text-right font-semibold text-zinc-200">{session.address}</dd>
                </div>
              )}
              <div className="flex items-start justify-between gap-3">
                <dt className="text-zinc-500">Level</dt>
                <dd className="font-semibold text-zinc-200">{LEVEL_LABELS[session.level]}</dd>
              </div>
            </dl>
            {session.map_url && (
              <a
                href={session.map_url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-neon/20 bg-neon/5 px-3 py-2 text-[11px] font-bold text-neon transition hover:bg-neon/10"
              >
                <ExternalLink className="size-3.5" /> Buka di Google Maps
              </a>
            )}
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/5 bg-black/20 p-2.5 text-[10px] text-zinc-500">
              <ShieldCheck className="size-3.5 text-neon" /> Sesi dikelola admin klub.
            </div>
          </div>

          {expenses.length > 0 && (
            <div className="surface-soft p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="size-4 text-amber-300" />
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">Pemakaian bola</p>
                </div>
                <span className="text-[10px] text-zinc-500">{expenses.length} catatan</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="display text-2xl leading-none text-white">{shuttleCount}</p>
                  <p className="text-[9px] uppercase tracking-wide text-zinc-500">Bola (pcs)</p>
                </div>
                <div>
                  <p className="display text-xl leading-none text-neon">{formatRupiah(totalExpense)}</p>
                  <p className="text-[9px] uppercase tracking-wide text-zinc-500">Total</p>
                </div>
                <div>
                  <p className="display text-xl leading-none text-amber-300">{formatRupiah(costPerPlayer)}</p>
                  <p className="text-[9px] uppercase tracking-wide text-zinc-500">/ pemain</p>
                </div>
              </div>
              <div className="mt-3 space-y-1 border-t border-white/5 pt-2">
                {expenses.slice(0, 3).map((expense) => (
                  <p key={expense.id} className="flex justify-between gap-2 text-[10px] text-zinc-500">
                    <span className="truncate">{expense.description}</span>
                    <span className="shrink-0">{formatRupiah(expense.total_cost)}</span>
                  </p>
                ))}
              </div>
              <p className="mt-2 text-[9px] text-zinc-600">Biaya dibagi rata ke {session.joinedCount} pemain yang join.</p>
            </div>
          )}

          <div className="surface-soft p-5">
            <div className="flex items-center gap-2">
              <Crown className="size-4 text-amber-300" />
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">Poin main</p>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-500">
              Hadir <span className="font-bold text-amber-300">+10</span> · Menang{" "}
              <span className="font-bold text-amber-300">+25</span> · Kalah{" "}
              <span className="font-bold text-amber-300">+5</span>
            </p>
            <Link href="/rewards" className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-neon hover:underline">
              Tukar poin jadi item <CalendarDays className="size-3" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
