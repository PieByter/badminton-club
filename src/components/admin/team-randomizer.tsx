"use client";

import Link from "next/link";
import { useState } from "react";
import { Dices, Info, Shuffle, Users } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui";
import { saveRandomizedTeamsAction } from "@/lib/actions/admin";
import {
  DEFAULT_TEAM_FORMAT,
  GENDER_LABELS,
  TEAM_FORMAT_PRESETS,
  serializeTeamFormat,
  slotQuota,
  teamFormatQuota,
  type TeamFormatSlot,
} from "@/lib/team-format";
import { cn } from "@/lib/utils";
import { TeamFormatBuilder } from "./team-format-builder";

export type RandomizerPlayer = {
  id: number;
  name: string;
  mmr: number;
  gender: string;
  avatar_color: string;
};

type PreviewLineup = {
  slot: TeamFormatSlot;
  players: RandomizerPlayer[];
};

type PreviewTeam = {
  name: string;
  players: RandomizerPlayer[];
  lineup: PreviewLineup[];
  averageMmr: number;
};

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function pickBalanced(pool: RandomizerPlayer[], needed: number): RandomizerPlayer[] {
  if (pool.length === needed) return [...pool];
  return pool
    .map((player) => ({ player, key: player.mmr + Math.random() * 140 - 70 }))
    .sort((a, b) => b.key - a.key)
    .slice(0, needed)
    .map((item) => item.player);
}

function distribute(pool: RandomizerPlayer[], needed: number, teamCount: number): RandomizerPlayer[][] {
  const teams = Array.from({ length: teamCount }, () => [] as RandomizerPlayer[]);
  if (needed === 0) return teams;

  const perTeam = needed / teamCount;
  if (!Number.isInteger(perTeam)) {
    throw new Error("Kuota pemain tidak bisa dibagi rata ke semua tim");
  }

  const chosen = pickBalanced(pool, needed);
  const bands = new Map<number, RandomizerPlayer[]>();
  for (const player of chosen) {
    const band = Math.floor(player.mmr / 75);
    bands.set(band, [...(bands.get(band) ?? []), player]);
  }

  const ordered = [...bands.keys()]
    .sort((a, b) => b - a)
    .flatMap((band) => shuffle(bands.get(band) ?? []));

  let cursor = 0;
  for (let round = 0; round < perTeam; round += 1) {
    const order = Array.from({ length: teamCount }, (_, index) => index);
    if (round % 2 === 1) order.reverse();
    for (const teamIndex of order) {
      teams[teamIndex].push(ordered[cursor]);
      cursor += 1;
    }
  }

  return teams;
}

function buildPreview(
  players: RandomizerPlayer[],
  slots: TeamFormatSlot[],
  teamCount: number,
  prefix: string,
): PreviewTeam[] {
  const quota = teamFormatQuota(slots);
  if (slots.length === 0 || quota.total < 2) {
    throw new Error("Tambahkan minimal satu partai dan dua pemain per tim.");
  }
  if (teamCount < 2) {
    throw new Error("Minimal dua tim untuk melakukan randomize.");
  }

  const males = players.filter((player) => player.gender === "male");
  const females = players.filter((player) => player.gender === "female");
  const maleNeeded = quota.male * teamCount;
  const femaleNeeded = quota.female * teamCount;

  if (males.length < maleNeeded) {
    throw new Error(`Butuh ${maleNeeded} putra untuk ${teamCount} tim, pool terpilih hanya ${males.length}.`);
  }
  if (females.length < femaleNeeded) {
    throw new Error(`Butuh ${femaleNeeded} putri untuk ${teamCount} tim, pool terpilih hanya ${females.length}.`);
  }

  const maleTeams = distribute(males, maleNeeded, teamCount);
  const femaleTeams = distribute(females, femaleNeeded, teamCount);

  return Array.from({ length: teamCount }, (_, index) => {
    const maleQueue = [...maleTeams[index]].sort((a, b) => b.mmr - a.mmr);
    const femaleQueue = [...femaleTeams[index]].sort((a, b) => b.mmr - a.mmr);
    const lineup = slots.map((slot) => {
      const counts = slotQuota(slot.type);
      return {
        slot,
        players: [...maleQueue.splice(0, counts.male), ...femaleQueue.splice(0, counts.female)],
      };
    });
    const teamPlayers = [...maleTeams[index], ...femaleTeams[index]];
    const averageMmr =
      teamPlayers.length > 0
        ? Math.round(teamPlayers.reduce((total, player) => total + player.mmr, 0) / teamPlayers.length)
        : 0;
    const suffix = index < 26 ? String.fromCharCode(65 + index) : String(index + 1);

    return {
      name: `${prefix.trim() || "Tim"} ${suffix}`,
      players: teamPlayers,
      lineup,
      averageMmr,
    };
  });
}

export function TeamRandomizer({
  tournamentId,
  teamSize,
  initialFormat,
  players,
  currentTeams,
  maxTeams,
  teamMatchCount,
}: {
  tournamentId: number;
  teamSize: number;
  initialFormat: TeamFormatSlot[];
  players: RandomizerPlayer[];
  currentTeams: number;
  maxTeams: number;
  teamMatchCount: number;
}) {
  const fallbackFormat = (() => {
    if (initialFormat.length > 0) return initialFormat.map((slot) => ({ ...slot }));
    const matching = TEAM_FORMAT_PRESETS.find((preset) => teamFormatQuota(preset.slots).total === teamSize);
    return (matching?.slots ?? DEFAULT_TEAM_FORMAT).map((slot) => ({ ...slot }));
  })();

  const [slots, setSlots] = useState<TeamFormatSlot[]>(fallbackFormat);
  const [teamCount, setTeamCount] = useState(() => Math.min(maxTeams, Math.max(2, currentTeams || 3)));
  const [prefix, setPrefix] = useState("Tim");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => new Set(players.map((player) => player.id)));
  const [preview, setPreview] = useState<PreviewTeam[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const quota = teamFormatQuota(slots);
  const selectedPlayers = players.filter((player) => selectedIds.has(player.id));
  const males = selectedPlayers.filter((player) => player.gender === "male");
  const females = selectedPlayers.filter((player) => player.gender === "female");
  const unknown = selectedPlayers.filter((player) => player.gender !== "male" && player.gender !== "female");
  const capacity = [
    quota.male > 0 ? Math.floor(males.length / quota.male) : Number.POSITIVE_INFINITY,
    quota.female > 0 ? Math.floor(females.length / quota.female) : Number.POSITIVE_INFINITY,
  ];
  const maxFeasible = Number.isFinite(Math.min(...capacity)) ? Math.min(...capacity) : 0;
  const assignments = preview
    ? JSON.stringify(
        preview.map((team) => ({
          name: team.name,
          userIds: team.players.map((player) => player.id),
        })),
      )
    : "";

  function updateSlots(next: TeamFormatSlot[]) {
    setSlots(next);
    setPreview(null);
    setError(null);
  }

  function togglePlayer(playerId: number) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(playerId)) next.delete(playerId);
      else next.add(playerId);
      return next;
    });
    setPreview(null);
  }

  function randomize() {
    try {
      const result = buildPreview(selectedPlayers, slots, teamCount, prefix);
      setPreview(result);
      setError(null);
    } catch (reason) {
      setPreview(null);
      setError(reason instanceof Error ? reason.message : "Gagal mengacak tim.");
    }
  }

  return (
    <form action={saveRandomizedTeamsAction} className="space-y-4">
      <input type="hidden" name="tournamentId" value={tournamentId} />
      <input type="hidden" name="teamFormat" value={serializeTeamFormat(slots)} />
      <input type="hidden" name="assignments" value={assignments} />

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="random-team-count" className="label">Jumlah tim</label>
          <input
            id="random-team-count"
            type="number"
            min={2}
            max={maxTeams}
            value={teamCount}
            onChange={(event) => {
              setTeamCount(Number(event.target.value));
              setPreview(null);
              setError(null);
            }}
            className="field"
          />
          <p className="mt-1.5 text-[10px] text-zinc-600">
            Slot turnamen maksimal {maxTeams} tim · pool terpilih cukup untuk {maxFeasible} tim.
          </p>
        </div>
        <div>
          <label htmlFor="random-team-prefix" className="label">Prefix nama tim</label>
          <input
            id="random-team-prefix"
            value={prefix}
            onChange={(event) => {
              setPrefix(event.target.value);
              setPreview(null);
            }}
            maxLength={24}
            placeholder="Tim"
            className="field"
          />
          <p className="mt-1.5 text-[10px] text-zinc-600">Contoh: Tim A, Tim B, Tim C.</p>
        </div>
      </div>

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="label mb-0">Format partai per tim</p>
          <span className="text-[10px] text-zinc-600">Bisa pilih preset atau susun sendiri</span>
        </div>
        <TeamFormatBuilder slots={slots} onChange={updateSlots} compact />
      </div>

      <div className="rounded-xl border border-white/5 bg-black/20 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="size-3.5 text-neon" />
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">Pool pemain</p>
          </div>
          <span className="text-[10px] text-zinc-500">
            {selectedPlayers.length}/{players.length} dipilih
          </span>
        </div>
        <p className="mt-1.5 text-[10px] text-zinc-500">
          <span className="text-sky-300">{males.length} putra</span>
          <span className="mx-1 text-zinc-700">·</span>
          <span className="text-rose-300">{females.length} putri</span>
          <span className="mx-1 text-zinc-700">·</span>
          <span>{unknown.length} belum diisi</span>
        </p>
        {unknown.length > 0 && (
          <p className="mt-1.5 flex items-start gap-1.5 text-[10px] leading-relaxed text-amber-200/80">
            <Info className="mt-0.5 size-3 shrink-0" />
            Anggota dengan gender kosong tidak akan dipakai randomizer. Lengkapi di{" "}
            <Link href="/admin/players" className="font-semibold underline underline-offset-2">
              Kelola Anggota
            </Link>
            .
          </p>
        )}

        <details className="mt-2.5">
          <summary className="cursor-pointer text-[11px] font-semibold text-zinc-300 hover:text-white">
            Atur pool pemain
          </summary>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedIds(new Set(players.map((player) => player.id)));
                setPreview(null);
              }}
              className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-zinc-300 transition hover:bg-white/10"
            >
              Pilih semua
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedIds(new Set<number>());
                setPreview(null);
              }}
              className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-zinc-300 transition hover:bg-white/10"
            >
              Kosongkan
            </button>
          </div>
          <div className="mt-2 grid max-h-72 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {players.map((player) => {
              const checked = selectedIds.has(player.id);
              return (
                <label
                  key={player.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1.5 transition",
                    checked
                      ? "border-neon/25 bg-neon/[0.06]"
                      : "border-white/5 bg-white/[0.02] opacity-55 hover:opacity-100",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePlayer(player.id)}
                    className="size-3 shrink-0 accent-lime-400"
                  />
                  <Avatar name={player.name} color={player.avatar_color} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-white">{player.name}</p>
                    <p className="text-[9px] text-zinc-500">
                      {GENDER_LABELS[player.gender] ?? player.gender} · {player.mmr} MMR
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </details>
      </div>

      {currentTeams > 0 && (
        <p className="rounded-xl border border-sky-400/20 bg-sky-400/5 px-3 py-2 text-[10px] leading-relaxed text-sky-200/80">
          <Shuffle className="mr-1 inline size-3" />
          Menyimpan pembagian baru akan mengganti {currentTeams} tim yang sudah ada.
        </p>
      )}

      {teamMatchCount > 0 && (
        <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/5 px-3 py-2.5 text-[10px] leading-relaxed text-amber-200/90">
          <input
            type="checkbox"
            name="confirmReset"
            checked={confirmReset}
            onChange={(event) => setConfirmReset(event.target.checked)}
            className="mt-0.5 size-3.5 shrink-0 accent-amber-400"
          />
          <span>
            Turnamen ini sudah punya {teamMatchCount} hasil team match. Menyimpan pembagian baru akan menghapus semua tim
            dan hasil match. Saya paham dan ingin reset.
          </span>
        </label>
      )}

      {error && <Alert tone="error">{error}</Alert>}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={randomize}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-neon px-5 py-2.5 text-sm font-extrabold text-[#07110a] transition hover:brightness-110 active:scale-[0.98]"
        >
          <Dices className="size-4" /> {preview ? "Acak ulang" : "Acak tim"}
        </button>
        <p className="text-[10px] leading-relaxed text-zinc-600">
          Pembagian memakai snake draft per gender dan balancing MMR. Pemain diacak ulang setiap klik.
        </p>
      </div>

      {preview && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-neon">Preview pembagian</p>
              <p className="text-[10px] text-zinc-500">
                {preview.length} tim · {preview.reduce((total, team) => total + team.players.length, 0)} pemain ·{" "}
                {quota.male} putra + {quota.female} putri per tim
              </p>
            </div>
            <p className="rounded-full bg-white/5 px-3 py-1 text-[10px] font-semibold text-zinc-400">
              Seed 1–{preview.length}
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {preview.map((team, index) => (
              <div key={team.name} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="display text-2xl leading-none text-white">{team.name}</p>
                    <p className="mt-1 text-[10px] text-zinc-500">
                      Avg {team.averageMmr} MMR · {team.players.length} pemain
                    </p>
                  </div>
                  <span className="rounded-full bg-neon/10 px-2 py-0.5 text-[9px] font-bold uppercase text-neon">
                    Seed {index + 1}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {team.players.map((player) => (
                    <span
                      key={player.id}
                      className="inline-flex items-center gap-1 rounded-full border border-white/5 bg-black/20 py-0.5 pl-0.5 pr-2 text-[10px] text-zinc-300"
                    >
                      <Avatar name={player.name} color={player.avatar_color} size="xs" />
                      {player.name}
                      <span
                        className={cn(
                          "font-bold",
                          player.gender === "male" ? "text-sky-400" : player.gender === "female" ? "text-rose-400" : "text-zinc-600",
                        )}
                      >
                        {player.gender === "male" ? "P" : player.gender === "female" ? "W" : "?"}
                      </span>
                    </span>
                  ))}
                </div>

                <div className="mt-2.5 space-y-1 rounded-xl border border-white/5 bg-black/20 p-2.5">
                  {team.lineup.map((line, lineIndex) => (
                    <div key={lineIndex} className="flex items-start justify-between gap-2 text-[10px]">
                      <span className="shrink-0 text-zinc-500">
                        {line.slot.label}
                        {line.slot.level ? ` · ${line.slot.level}` : ""}
                      </span>
                      <span className="truncate text-right font-medium text-zinc-300">
                        {line.players.map((player) => player.name.split(" ")[0]).join(" + ")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <SubmitButton
        className="w-full"
        pendingText="Menyimpan pembagian tim..."
        disabled={!preview || (teamMatchCount > 0 && !confirmReset)}
      >
        <Dices className="size-4" /> Simpan pembagian tim
      </SubmitButton>
    </form>
  );
}
