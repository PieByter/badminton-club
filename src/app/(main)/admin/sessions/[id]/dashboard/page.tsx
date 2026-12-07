import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CircleDashed,
  Clock,
  LayoutGrid,
  Monitor,
  Users,
  XCircle,
} from "lucide-react";
import { DashboardRefresh } from "@/components/dashboard-refresh";
import { PetSprite } from "@/components/pets";
import { EmptyState, PageHeader, buttonStyles } from "@/components/ui";
import {
  getEquippedCosmeticsForUsers,
  getSession,
  getSessionCourtAssignments,
  getSessionMatchDetails,
  getSessionRounds,
  type SessionMatchDetail,
} from "@/lib/queries";
import { getGameNumberMap } from "@/lib/session-games";
import { countSetWins, parseMatchSets } from "@/lib/match-sets";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Game Dashboard" };

type GamePlayer = {
  user_id: number;
  user_name: string;
  avatar_color: string;
  mmr: number;
  slot: number;
};

type GameEntry = {
  key: string;
  gameNo: number;
  courtNo: number;
  roundId: number | null;
  roundLabel: string;
  timeLabel: string;
  players: GamePlayer[];
  match: SessionMatchDetail | null;
};

function playerKey(ids: number[]) {
  return [...ids].sort((a, b) => a - b).join("-");
}

export default async function GameDashboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = getSession(Number(id));
  if (!session) notFound();

  const rounds = getSessionRounds(session.id);
  const courtAssignments = getSessionCourtAssignments(session.id);
  const matches = getSessionMatchDetails(session.id);
  const joinedPlayers = session.players.filter(
    (player) => player.status === "joined" || player.status === "attended",
  );
  const cosmetics = getEquippedCosmeticsForUsers(joinedPlayers.map((player) => player.id));
  const petPlayers = joinedPlayers.map((player) => ({
    id: player.id,
    name: player.name,
    pet: cosmetics.get(player.id)?.pet?.payload ?? null,
    petVariant: cosmetics.get(player.id)?.pet?.variant ?? 0,
  }));
  const orderedMatches = [...matches].sort(
    (a, b) => a.played_at.localeCompare(b.played_at) || a.id - b.id,
  );
  const usedMatches = new Set<number>();

  function findMatch(players: GamePlayer[], courtNo: number) {
    if (players.length < 2) return null;
    const key = playerKey(players.map((player) => player.user_id));
    const match = orderedMatches.find(
      (candidate) =>
        !usedMatches.has(candidate.id) &&
        candidate.players.length === players.length &&
        playerKey(candidate.players.map((player) => player.user_id)) === key &&
        (candidate.court_no === null || candidate.court_no === courtNo),
    );
    if (match) usedMatches.add(match.id);
    return match ?? null;
  }

  const games: GameEntry[] = [];
  if (rounds.length > 0) {
    const gameNumbers = getGameNumberMap(rounds, session.court_count);
    for (const round of rounds) {
      for (let courtNo = 1; courtNo <= session.court_count; courtNo += 1) {
        const players = round.assignments
          .filter((assignment) => assignment.court_no === courtNo)
          .map((assignment) => ({
            user_id: assignment.user_id,
            user_name: assignment.user_name,
            avatar_color: assignment.avatar_color,
            mmr: assignment.mmr,
            slot: assignment.slot,
          }));
        if (players.length === 0) continue;
        games.push({
          key: `${round.id}-${courtNo}`,
          gameNo: gameNumbers.get(`${round.id}-${courtNo}`) ?? 0,
          courtNo,
          roundId: round.id,
          roundLabel: round.label || `Babak ${round.round_no}`,
          timeLabel:
            round.start_time || round.end_time
              ? `${round.start_time || "—"}–${round.end_time || "—"}`
              : "",
          players,
          match: findMatch(players, courtNo),
        });
      }
    }
  } else {
    let gameNo = 0;
    for (let courtNo = 1; courtNo <= session.court_count; courtNo += 1) {
      const players = courtAssignments
        .filter((assignment) => assignment.court_no === courtNo)
        .map((assignment) => ({
          user_id: assignment.user_id,
          user_name: assignment.user_name,
          avatar_color: assignment.avatar_color,
          mmr: assignment.mmr,
          slot: assignment.slot,
        }));
      if (players.length === 0) continue;
      gameNo += 1;
      games.push({
        key: `static-${courtNo}`,
        gameNo,
        courtNo,
        roundId: null,
        roundLabel: "Lineup awal",
        timeLabel: "",
        players,
        match: findMatch(players, courtNo),
      });
    }
  }

  const recorded = games.filter((game) => game.match && game.match.ranked === 1).length;
  const casual = games.filter((game) => game.match && game.match.ranked === 0).length;
  const unrecorded = games.filter((game) => !game.match && game.players.length >= 4).length;
  const incomplete = games.filter((game) => game.players.length < 4).length;
  const courts = Array.from({ length: session.court_count }, (_, index) => index + 1);

  return (
    <div className="space-y-7">
      <Link
        href={`/admin/sessions/${session.id}`}
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-white"
      >
        <ArrowLeft className="size-4" /> Kembali ke kelola sesi
      </Link>

      <PageHeader
        eyebrow="Admin · Game dashboard"
        title="Monitor Game"
        description={`${session.title} · ${formatDate(session.date)} · ${session.court_count} lapangan. Pantau game yang sudah dicatat dan delta MMR pemain.`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <DashboardRefresh />
            <Link href={`/sessions/${session.id}`} className={buttonStyles.dark}>
              <Monitor className="size-4" /> Halaman publik
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="surface-soft p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Total game</p>
          <p className="display mt-1 text-3xl leading-none text-white">{games.length}</p>
        </div>
        <div className="surface-soft p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Sudah dicatat</p>
          <p className="display mt-1 text-3xl leading-none text-emerald-300">{recorded}</p>
        </div>
        <div className="surface-soft p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">Casual</p>
          <p className="display mt-1 text-3xl leading-none text-sky-300">{casual}</p>
        </div>
        <div className="surface-soft p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Belum dicatat</p>
          <p className="display mt-1 text-3xl leading-none text-amber-300">{unrecorded}</p>
        </div>
        <div className="surface-soft p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Belum lengkap</p>
          <p className="display mt-1 text-3xl leading-none text-zinc-400">{incomplete}</p>
        </div>
      </div>

      {petPlayers.length > 0 && (
        <section className="surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-neon" />
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">Pemain & pet</p>
            </div>
            <span className="text-[10px] text-zinc-600">{petPlayers.length} pemain · klik pet untuk aksi</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {petPlayers.map((player) => (
              <div
                key={player.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/5 bg-black/20 py-0.5 pl-0.5 pr-2.5"
              >
                <PetSprite pet={player.pet ?? "🏸"} size="sm" interactive seed={player.name} variant={player.petVariant} />
                <span className="text-[10px] font-semibold text-zinc-300">{player.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {games.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {courts.map((courtNo) => {
            const courtGames = games.filter((game) => game.courtNo === courtNo);
            return (
              <section key={courtNo} className="surface p-4">
                <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-3">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-zinc-500">Lapangan</p>
                    <h2 className="display text-3xl leading-none text-white">{courtNo}</h2>
                  </div>
                  <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-zinc-400">
                    {courtGames.length} game
                  </span>
                </div>

                <div className="mt-3 space-y-3">
                  {courtGames.length > 0 ? (
                    courtGames.map((game) => (
                      <GameCard key={game.key} game={game} sessionId={session.id} />
                    ))
                  ) : (
                    <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-[10px] text-zinc-600">
                      Belum ada game di lapangan ini.
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<LayoutGrid className="size-5" />}
          title="Belum ada game"
          description="Buat rotasi babak dan isi 4 pemain per lapangan dari halaman kelola sesi."
          action={
            <Link href={`/admin/sessions/${session.id}`} className={buttonStyles.primary}>
              <LayoutGrid className="size-4" /> Atur game & lapangan
            </Link>
          }
        />
      )}

      <p className="text-[10px] leading-relaxed text-zinc-600">
        Status <span className="text-emerald-300">Sudah dicatat</span> berarti ada match dengan 4 pemain yang sama
        di lapangan tersebut. Delta MMR diambil dari hasil match. Halaman refresh otomatis tiap 15 detik.
      </p>
    </div>
  );
}

function GameCard({ game, sessionId }: { game: GameEntry; sessionId: number }) {
  const match = game.match;
  const sets = match ? parseMatchSets(match.sets) : [];
  const setWins = countSetWins(sets);
  const hasSets = sets.length > 0;
  const hasScore = hasSets || (match ? match.team1_score !== 0 || match.team2_score !== 0 : false);
  const complete = game.players.length >= 4;
  const status = match
    ? match.ranked === 1
      ? "Sudah dicatat"
      : "Casual"
    : complete
      ? "Belum dicatat"
      : "Belum lengkap";
  const team1 = match?.players.filter((player) => player.team === 1) ?? [];
  const team2 = match?.players.filter((player) => player.team === 2) ?? [];

  return (
    <div
      className={cn(
        "rounded-xl border p-3",
        match
          ? match.ranked === 1
            ? "border-emerald-400/15 bg-emerald-400/[0.03]"
            : "border-sky-400/15 bg-sky-400/[0.03]"
          : complete
            ? "border-amber-400/15 bg-amber-400/[0.03]"
            : "border-white/5 bg-white/[0.02]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p
            title={`Game ${game.gameNo}`}
            className="text-[11px] font-black uppercase tracking-[0.12em] text-white"
          >
            G{game.gameNo}
          </p>
          <p className="mt-0.5 truncate text-[9px] text-zinc-600">
            {game.roundLabel}
            {game.timeLabel ? ` · ${game.timeLabel}` : ""}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide",
            match
              ? match.ranked === 1
                ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                : "border-sky-400/25 bg-sky-400/10 text-sky-300"
              : complete
                ? "border-amber-400/25 bg-amber-400/10 text-amber-300"
                : "border-white/10 bg-white/5 text-zinc-500",
          )}
        >
          {match ? (
            match.ranked === 1 ? (
              <CheckCircle2 className="size-2.5" />
            ) : (
              <CircleDashed className="size-2.5" />
            )
          ) : complete ? (
            <Clock className="size-2.5" />
          ) : (
            <XCircle className="size-2.5" />
          )}
          {status}
        </span>
      </div>

      {match ? (
        <>
          <div className="mt-2.5 space-y-1">
            {team1.map((player) => (
              <PlayerDelta key={player.user_id} player={player} ranked={match.ranked === 1} />
            ))}
            <p className="py-0.5 text-center text-[8px] font-bold uppercase tracking-[0.18em] text-zinc-700">
              vs
            </p>
            {team2.map((player) => (
              <PlayerDelta key={player.user_id} player={player} ranked={match.ranked === 1} />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-white/5 pt-2 text-[9px] text-zinc-500">
            <span>
              {hasSets
                ? `Set ${setWins.a}–${setWins.b}`
                : hasScore
                  ? `Skor ${match.team1_score}–${match.team2_score}`
                  : "Tanpa skor"}
            </span>
            <span>{match.ranked === 1 ? "Ranked MMR" : "Casual · tanpa MMR"}</span>
          </div>
          {hasSets && (
            <div className="mt-1 flex flex-wrap gap-1">
              {sets.map((set, index) => (
                <span key={index} className="rounded bg-white/5 px-1 py-0.5 font-mono text-[7px] text-zinc-600">
                  {set.a}–{set.b}
                </span>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="mt-2.5 grid grid-cols-2 gap-1">
            {game.players.map((player) => (
              <div
                key={player.user_id}
                className="flex min-w-0 items-center justify-between gap-1 rounded-md bg-black/20 px-1.5 py-1 text-[9px]"
              >
                <span className="truncate text-zinc-300">{player.user_name}</span>
                <span className="shrink-0 font-mono text-[8px] text-zinc-600">{player.mmr}</span>
              </div>
            ))}
          </div>
          {!complete && (
            <p className="mt-1.5 text-[9px] text-amber-300">Kurang {4 - game.players.length} pemain</p>
          )}
          {complete && (
            <Link
              href={
                game.roundId
                  ? `/admin/sessions/${sessionId}?round=${game.roundId}&court=${game.courtNo}#catat-match`
                  : `/admin/sessions/${sessionId}#catat-match`
              }
              className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold text-neon hover:underline"
            >
              <Users className="size-3" /> Catat hasil game ini →
            </Link>
          )}
        </>
      )}
    </div>
  );
}

function PlayerDelta({
  player,
  ranked,
}: {
  player: { name: string; delta: number };
  ranked: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 text-[10px]">
      <span className="truncate text-zinc-300">{player.name}</span>
      {ranked && (
        <span
          className={cn(
            "shrink-0 font-mono font-bold",
            player.delta > 0
              ? "text-emerald-400"
              : player.delta < 0
                ? "text-rose-400"
                : "text-zinc-500",
          )}
        >
          {player.delta >= 0 ? "+" : ""}
          {player.delta}
        </span>
      )}
    </div>
  );
}
