"use client";

import { useActionState, useState } from "react";
import { CalendarPlus, Plus, Save, Trophy } from "lucide-react";
import {
  createRewardAction,
  createSessionAction,
  createTournamentAction,
  createTournamentTemplateAction,
  recordMatchAction,
  updateSessionAction,
} from "@/lib/actions/admin";
import type { ActionState } from "@/lib/actions/types";
import { BANNER_THEMES, BANNER_THEME_KEYS } from "@/lib/banners";
import { FRAME_KEYS, FRAME_STYLES, RARITY_LABELS } from "@/lib/cosmetics";
import { PET_KEYS, PETS } from "@/lib/pets";
import {
  DEFAULT_TEAM_FORMAT,
  parseTeamFormat,
  serializeTeamFormat,
  teamFormatQuota,
  type TeamFormatSlot,
} from "@/lib/team-format";
import { Alert } from "../ui";
import { SubmitButton } from "../submit-button";
import { TeamFormatBuilder } from "./team-format-builder";

export function CreateSessionForm({ defaultDate }: { defaultDate: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(createSessionAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="title" className="label">Judul sesi</label>
        <input id="title" name="title" required placeholder="Open Play — Selasa Malam" className="field" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label htmlFor="date" className="label">Tanggal</label>
          <input id="date" name="date" type="date" required defaultValue={defaultDate} className="field" />
        </div>
        <div>
          <label htmlFor="startTime" className="label">Mulai</label>
          <input id="startTime" name="startTime" type="time" required defaultValue="19:00" className="field" />
        </div>
        <div>
          <label htmlFor="endTime" className="label">Selesai</label>
          <input id="endTime" name="endTime" type="time" required defaultValue="22:00" className="field" />
        </div>
      </div>

      <div>
        <label htmlFor="venue" className="label">Venue</label>
        <input id="venue" name="venue" required placeholder="GOR Angkasa" className="field" />
      </div>

      <div>
        <label htmlFor="court" className="label">Label lapangan (opsional)</label>
        <input id="court" name="court" placeholder="Court 1–2" className="field" />
      </div>

      <div>
        <label htmlFor="address" className="label">Alamat lapangan (opsional)</label>
        <input id="address" name="address" placeholder="Jl. Gatot Subroto No. 12, Medan" className="field" />
      </div>

      <div>
        <label htmlFor="mapUrl" className="label">Link Google Maps (opsional)</label>
        <input
          id="mapUrl"
          name="mapUrl"
          type="url"
          placeholder="https://maps.google.com/..."
          className="field"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="capacity" className="label">Kapasitas</label>
          <input id="capacity" name="capacity" type="number" min={2} max={60} defaultValue={12} required className="field" />
        </div>
        <div>
          <label htmlFor="level" className="label">Level</label>
          <select id="level" name="level" defaultValue="all" className="field">
            <option value="all">Semua level</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
        <div>
          <label htmlFor="courtCount" className="label">Jumlah lapangan</label>
          <input
            id="courtCount"
            name="courtCount"
            type="number"
            min={1}
            max={12}
            defaultValue={2}
            required
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="noShowFine" className="label">Denda no-show (Rp)</label>
        <input
          id="noShowFine"
          name="noShowFine"
          type="number"
          min={0}
          max={1_000_000}
          step={5000}
          defaultValue={25000}
          className="field"
        />
        <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-600">
          Dikenakan otomatis saat peserta yang sudah join ditandai tidak hadir. Isi 0 untuk menonaktifkan.
        </p>
      </div>

      <div>
        <label htmlFor="notes" className="label">Catatan (opsional)</label>
        <textarea id="notes" name="notes" rows={2} placeholder="Bawa shuttlecock sendiri, biaya court dibagi rata." className="field resize-none" />
      </div>

      {state?.error && <Alert tone="error">{state.error}</Alert>}

      <SubmitButton className="w-full" pendingText="Membuat sesi...">
        <CalendarPlus className="size-4" /> Buat sesi
      </SubmitButton>
    </form>
  );
}

export function EditSessionForm({
  session,
}: {
  session: {
    id: number;
    title: string;
    date: string;
    start_time: string;
    end_time: string;
    venue: string;
    court: string;
    address: string;
    map_url: string;
    capacity: number;
    court_count: number;
    no_show_fine: number;
    level: string;
    notes: string;
  };
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(updateSessionAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="sessionId" value={session.id} />

      <div>
        <label htmlFor="edit-title" className="label">Judul sesi</label>
        <input id="edit-title" name="title" required defaultValue={session.title} className="field" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label htmlFor="edit-date" className="label">Tanggal</label>
          <input id="edit-date" name="date" type="date" required defaultValue={session.date} className="field" />
        </div>
        <div>
          <label htmlFor="edit-start" className="label">Mulai</label>
          <input id="edit-start" name="startTime" type="time" required defaultValue={session.start_time} className="field" />
        </div>
        <div>
          <label htmlFor="edit-end" className="label">Selesai</label>
          <input id="edit-end" name="endTime" type="time" required defaultValue={session.end_time} className="field" />
        </div>
      </div>

      <div>
        <label htmlFor="edit-venue" className="label">Venue</label>
        <input id="edit-venue" name="venue" required defaultValue={session.venue} className="field" />
      </div>

      <div>
        <label htmlFor="edit-court" className="label">Label lapangan (opsional)</label>
        <input id="edit-court" name="court" defaultValue={session.court} className="field" />
      </div>

      <div>
        <label htmlFor="edit-address" className="label">Alamat lapangan (opsional)</label>
        <input id="edit-address" name="address" defaultValue={session.address} placeholder="Jl. Gatot Subroto No. 12, Medan" className="field" />
      </div>

      <div>
        <label htmlFor="edit-map" className="label">Link Google Maps (opsional)</label>
        <input id="edit-map" name="mapUrl" type="url" defaultValue={session.map_url} placeholder="https://maps.google.com/..." className="field" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="edit-capacity" className="label">Kapasitas</label>
          <input id="edit-capacity" name="capacity" type="number" min={2} max={60} required defaultValue={session.capacity} className="field" />
        </div>
        <div>
          <label htmlFor="edit-level" className="label">Level</label>
          <select id="edit-level" name="level" defaultValue={session.level} className="field">
            <option value="all">Semua level</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
        <div>
          <label htmlFor="edit-court-count" className="label">Jumlah lapangan</label>
          <input
            id="edit-court-count"
            name="courtCount"
            type="number"
            min={1}
            max={12}
            required
            defaultValue={session.court_count}
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="edit-no-show-fine" className="label">Denda no-show (Rp)</label>
        <input
          id="edit-no-show-fine"
          name="noShowFine"
          type="number"
          min={0}
          max={1_000_000}
          step={5000}
          defaultValue={session.no_show_fine}
          className="field"
        />
        <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-600">
          Dikenakan otomatis saat peserta yang sudah join ditandai tidak hadir. Isi 0 untuk menonaktifkan.
        </p>
      </div>

      <div>
        <label htmlFor="edit-notes" className="label">Catatan (opsional)</label>
        <textarea id="edit-notes" name="notes" rows={3} defaultValue={session.notes} className="field resize-none" />
      </div>

      {state?.error && <Alert tone="error">{state.error}</Alert>}

      <SubmitButton className="w-full" pendingText="Menyimpan jadwal...">
        <Save className="size-4" /> Simpan perubahan
      </SubmitButton>
    </form>
  );
}

type PlayerOption = { id: number; name: string; mmr: number };

function PlayerSelect({
  name,
  label,
  players,
  defaultValue,
}: {
  name: string;
  label: string;
  players: PlayerOption[];
  defaultValue?: number | string;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <select name={name} defaultValue={defaultValue} className="field">
        <option value="">Pilih pemain</option>
        {players.map((player) => (
          <option key={player.id} value={player.id}>
            {player.name} ({player.mmr})
          </option>
        ))}
      </select>
    </div>
  );
}

function LockedPlayer({
  name,
  userId,
  players,
}: {
  name: string;
  userId: number;
  players: PlayerOption[];
}) {
  const player = players.find((item) => item.id === userId);
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-black/20 px-3 py-2">
      <input type="hidden" name={name} value={userId} />
      <span className="truncate text-xs font-semibold text-white">{player?.name ?? `Pemain #${userId}`}</span>
      <span className="shrink-0 font-mono text-[10px] text-zinc-500">{player?.mmr ?? "—"}</span>
    </div>
  );
}

export function RecordMatchForm({
  sessionId,
  tournamentId,
  players,
  title = "Catat hasil match",
  courts = 0,
  allowCasual = false,
  defaultPlayers,
  defaultCourtNo,
}: {
  sessionId?: number;
  tournamentId?: number;
  players: PlayerOption[];
  title?: string;
  courts?: number;
  allowCasual?: boolean;
  defaultPlayers?: number[];
  defaultCourtNo?: number;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(recordMatchAction, null);
  const [format, setFormat] = useState<"singles" | "doubles">("doubles");
  const [ranked, setRanked] = useState(true);
  const casual = allowCasual && !ranked;
  const lockedPlayers = Boolean(defaultPlayers && defaultPlayers.length > 0);

  return (
    <form
      key={defaultPlayers?.join("-") ?? "manual"}
      action={formAction}
      className="space-y-4"
    >
      {sessionId && <input type="hidden" name="sessionId" value={sessionId} />}
      {tournamentId && <input type="hidden" name="tournamentId" value={tournamentId} />}
      <input type="hidden" name="format" value={format} />
      <input type="hidden" name="ranked" value={ranked ? "1" : "0"} />

      {defaultPlayers && defaultPlayers.length > 0 && (
        <Alert tone="info">
          Form terisi otomatis dari game yang dipilih. Pilih pemenang atau isi detail set, lalu simpan.
        </Alert>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-white">{title}</p>
        {lockedPlayers ? (
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold text-zinc-400">
            Doubles · 4 pemain
          </span>
        ) : (
          <div className="inline-flex rounded-full border border-white/10 bg-black/20 p-0.5">
            {(["singles", "doubles"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFormat(item)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize transition ${
                  format === item ? "bg-neon text-[#07110a]" : "text-zinc-400 hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </div>

      {allowCasual && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/20 p-2.5">
          <div className="inline-flex rounded-full border border-white/10 bg-white/[0.03] p-0.5">
            <button
              type="button"
              onClick={() => setRanked(true)}
              className={`rounded-full px-3 py-1 text-[10px] font-bold transition ${
                ranked ? "bg-neon text-[#07110a]" : "text-zinc-400 hover:text-white"
              }`}
            >
              Ranked MMR
            </button>
            <button
              type="button"
              onClick={() => setRanked(false)}
              className={`rounded-full px-3 py-1 text-[10px] font-bold transition ${
                !ranked ? "bg-sky-400 text-[#07110a]" : "text-zinc-400 hover:text-white"
              }`}
            >
              Casual
            </button>
          </div>
          <p className="text-[10px] leading-relaxed text-zinc-500">
            {ranked ? "MMR dihitung dari pemenang / detail set." : "Casual: tanpa MMR dan tanpa poin. Skor opsional."}
          </p>
        </div>
      )}

      {ranked ? (
        <div>
          <label htmlFor="match-winner" className="label">Pemenang (kalau tanpa skor)</label>
          <select id="match-winner" name="winner" defaultValue="1" className="field text-xs">
            <option value="1">Tim 1 menang</option>
            <option value="2">Tim 2 menang</option>
          </select>
          <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-600">
            Kalau detail set diisi, pemenang dihitung otomatis dari set. Kalau skor akhir diisi, pemenang dihitung dari skor.
          </p>
        </div>
      ) : (
        <input type="hidden" name="winner" value="1" />
      )}

      {courts > 0 && (
        <div>
          <label htmlFor="match-court" className="label">Lapangan</label>
          <select id="match-court" name="courtNo" defaultValue={defaultCourtNo ?? 1} className="field text-xs">
            {Array.from({ length: courts }, (_, index) => index + 1).map((courtNo) => (
              <option key={courtNo} value={courtNo}>Lapangan {courtNo}</option>
            ))}
          </select>
        </div>
      )}

      {players.length < (format === "singles" ? 2 : 4) ? (
        <Alert tone="info">
          Butuh minimal {format === "singles" ? 2 : 4} pemain untuk format {format}. Tambah peserta dulu.
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neon">Tim 1</p>
          {lockedPlayers && defaultPlayers ? (
            <>
              <LockedPlayer name="team1p1" userId={defaultPlayers[0]} players={players} />
              <LockedPlayer name="team1p2" userId={defaultPlayers[1]} players={players} />
            </>
          ) : (
            <>
              <PlayerSelect name="team1p1" label="Pemain 1" players={players} defaultValue={defaultPlayers?.[0]} />
              {format === "doubles" && (
                <PlayerSelect name="team1p2" label="Pemain 2" players={players} defaultValue={defaultPlayers?.[1]} />
              )}
            </>
          )}
          <div>
            <label className="label">Skor akhir (opsional)</label>
            <input
              key={ranked ? "score1-ranked" : "score1-casual"}
              name="score1"
              type="number"
              min={0}
              max={99}
              defaultValue=""
              placeholder="Opsional"
              className="field"
            />
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">Tim 2</p>
          {lockedPlayers && defaultPlayers ? (
            <>
              <LockedPlayer name="team2p1" userId={defaultPlayers[2]} players={players} />
              <LockedPlayer name="team2p2" userId={defaultPlayers[3]} players={players} />
            </>
          ) : (
            <>
              <PlayerSelect name="team2p1" label="Pemain 1" players={players} defaultValue={defaultPlayers?.[2]} />
              {format === "doubles" && (
                <PlayerSelect name="team2p2" label="Pemain 2" players={players} defaultValue={defaultPlayers?.[3]} />
              )}
            </>
          )}
          <div>
            <label className="label">Skor akhir (opsional)</label>
            <input
              key={ranked ? "score2-ranked" : "score2-casual"}
              name="score2"
              type="number"
              min={0}
              max={99}
              defaultValue=""
              placeholder="Opsional"
              className="field"
            />
          </div>
        </div>
      </div>

      <details className="rounded-xl border border-white/10 bg-black/20 p-3">
        <summary className="cursor-pointer text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
          Detail set (opsional)
        </summary>
        <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-600">
          Isi kalau mau mencatat set. Kosongkan kalau cukup memilih pemenang atau mengisi skor akhir.
        </p>
        <div className="mt-2 space-y-2">
          {[1, 2, 3].map((setNo) => (
            <div key={setNo} className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
              <span className="text-[10px] font-semibold text-zinc-500">Set {setNo}</span>
              <input
                name={`set${setNo}a`}
                type="number"
                min={0}
                max={99}
                inputMode="numeric"
                placeholder="Tim 1"
                className="field py-1.5 text-center text-xs"
              />
              <span className="text-[10px] text-zinc-600">–</span>
              <input
                name={`set${setNo}b`}
                type="number"
                min={0}
                max={99}
                inputMode="numeric"
                placeholder="Tim 2"
                className="field py-1.5 text-center text-xs"
              />
            </div>
          ))}
        </div>
      </details>

      <div>
        <label htmlFor="note" className="label">Catatan (opsional)</label>
        <input id="note" name="note" placeholder={casual ? "Main santai, skor tidak dicatat..." : "Match seru, rubber set!"} className="field" />
      </div>

      {casual && (
        <Alert tone="info">
          Match casual tetap tercatat di riwayat sesi, tapi tidak mengubah MMR, win rate, achievement match, atau poin.
        </Alert>
      )}

      {state?.error && <Alert tone="error">{state.error}</Alert>}
      {state?.success && <Alert tone="success">{state.success}</Alert>}

      <SubmitButton className="w-full" pendingText="Menyimpan match...">
        <Save className="size-4" /> Simpan hasil match
      </SubmitButton>
      <p className="text-[10px] leading-relaxed text-zinc-600">
        {casual
          ? "Match casual tidak dihitung ke MMR/poin. Skor dan set opsional."
          : "MMR dihitung dari pemenang (pilihan, skor akhir, atau detail set). Skor opsional. Menang +25 poin, kalah +5 poin."}
      </p>
    </form>
  );
}

type TournamentTemplateOption = {
  id: number;
  name: string;
  format: string;
  teamSize: number;
  bestOf: number;
  pointsToWin: number;
  teamFormat: string;
};

export function CreateTournamentForm({ templates }: { templates: TournamentTemplateOption[] }) {
  const [state, formAction] = useActionState<ActionState, FormData>(createTournamentAction, null);
  const [templateId, setTemplateId] = useState("");
  const [format, setFormat] = useState("doubles");
  const [teamSize, setTeamSize] = useState(2);
  const [teamFormat, setTeamFormat] = useState<TeamFormatSlot[]>([]);
  const [bestOf, setBestOf] = useState(1);
  const [pointsToWin, setPointsToWin] = useState(21);
  const quota = teamFormatQuota(teamFormat);
  const effectiveTeamSize = format === "team" && teamFormat.length > 0 ? quota.total : teamSize;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="teamSize" value={effectiveTeamSize} />
      <input
        type="hidden"
        name="teamFormat"
        value={format === "team" ? serializeTeamFormat(teamFormat) : "[]"}
      />

      <div>
        <label htmlFor="t-name" className="label">Nama turnamen</label>
        <input id="t-name" name="name" required placeholder="Monthly Smash #13" className="field" />
      </div>

      {templates.length > 0 && (
        <div>
          <label htmlFor="t-template" className="label">Template (opsional)</label>
          <select
            id="t-template"
            name="templateId"
            value={templateId}
            className="field"
            onChange={(event) => {
              setTemplateId(event.target.value);
              const template = templates.find((item) => String(item.id) === event.target.value);
              if (!template) return;
              const slots = parseTeamFormat(template.teamFormat);
              setFormat(template.format);
              setTeamSize(template.teamSize);
              setTeamFormat(slots);
              setBestOf(template.bestOf);
              setPointsToWin(template.pointsToWin);
            }}
          >
            <option value="">Custom / tanpa template</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>{template.name}</option>
            ))}
          </select>
          <p className="mt-1.5 text-[10px] text-zinc-600">
            Pilih template untuk mengisi format, susunan match, team size, best of, dan poin otomatis.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="t-type" className="label">Tipe</label>
          <select id="t-type" name="type" defaultValue="monthly" className="field">
            <option value="monthly">Bulanan</option>
            <option value="annual">Tahunan</option>
            <option value="special">Spesial</option>
          </select>
        </div>
        <div>
          <label htmlFor="t-format" className="label">Format</label>
          <select
            id="t-format"
            name="format"
            value={format}
            onChange={(event) => {
              const next = event.target.value;
              setFormat(next);
              if (next === "team" && teamFormat.length === 0) {
                const slots = DEFAULT_TEAM_FORMAT.map((slot) => ({ ...slot }));
                setTeamFormat(slots);
                setTeamSize(teamFormatQuota(slots).total);
              }
            }}
            className="field"
          >
            <option value="doubles">Doubles</option>
            <option value="singles">Singles</option>
            <option value="mixed">Mixed doubles</option>
            <option value="team">Team / beregu</option>
          </select>
        </div>
        <div>
          <label htmlFor="t-best-of" className="label">Best of</label>
          <select
            id="t-best-of"
            name="bestOf"
            value={bestOf}
            onChange={(event) => setBestOf(Number(event.target.value))}
            className="field"
          >
            <option value={1}>Best of 1</option>
            <option value={3}>Best of 3</option>
            <option value={5}>Best of 5</option>
          </select>
        </div>
        <div>
          <label htmlFor="t-points" className="label">Poin menang</label>
          <select
            id="t-points"
            name="pointsToWin"
            value={pointsToWin}
            onChange={(event) => setPointsToWin(Number(event.target.value))}
            className="field"
          >
            <option value={11}>11</option>
            <option value={15}>15</option>
            <option value={21}>21</option>
          </select>
        </div>
        <div>
          <label htmlFor="t-start" className="label">Mulai</label>
          <input id="t-start" name="startDate" type="date" required className="field" />
        </div>
        <div>
          <label htmlFor="t-end" className="label">Selesai</label>
          <input id="t-end" name="endDate" type="date" required className="field" />
        </div>
        <div>
          <label htmlFor="t-max" className="label">Maks {format === "team" ? "tim" : "peserta"}</label>
          <input id="t-max" name="maxParticipants" type="number" min={4} max={128} defaultValue={16} className="field" />
        </div>
        <div>
          <label htmlFor="t-fee" className="label">Entry fee (poin)</label>
          <input id="t-fee" name="entryPoints" type="number" min={0} defaultValue={0} className="field" />
        </div>
      </div>

      {format === "team" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="label mb-0">Susunan match per tim</p>
            <span className="text-[10px] text-zinc-600">{quota.total} pemain / tim</span>
          </div>
          <TeamFormatBuilder
            slots={teamFormat}
            onChange={(next) => {
              setTeamFormat(next);
              setTeamSize(teamFormatQuota(next).total);
            }}
          />
          <p className="rounded-xl border border-sky-400/20 bg-sky-400/5 px-3 py-2 text-[10px] leading-relaxed text-sky-200/80">
            Format team: setiap tim butuh {quota.male} putra + {quota.female} putri. Setelah turnamen dibuat, admin bisa
            randomize pembagian tim dengan balancing MMR dari halaman detail turnamen.
          </p>
        </div>
      )}

      <div>
        <label htmlFor="t-venue" className="label">Venue</label>
        <input id="t-venue" name="venue" placeholder="GOR Angkasa" className="field" />
      </div>

      <div>
        <label htmlFor="t-desc" className="label">Deskripsi</label>
        <textarea id="t-desc" name="description" rows={3} placeholder="Format, hadiah, dan aturan turnamen..." className="field resize-none" />
      </div>

      {state?.error && <Alert tone="error">{state.error}</Alert>}

      <SubmitButton className="w-full" pendingText="Membuat turnamen...">
        <Trophy className="size-4" /> Buat turnamen
      </SubmitButton>
    </form>
  );
}

export function CreateTournamentTemplateForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(createTournamentTemplateAction, null);
  const [format, setFormat] = useState("team");
  const [teamFormat, setTeamFormat] = useState<TeamFormatSlot[]>(() =>
    DEFAULT_TEAM_FORMAT.map((slot) => ({ ...slot })),
  );
  const quota = teamFormatQuota(teamFormat);
  const effectiveTeamSize = format === "team" && teamFormat.length > 0 ? quota.total : 2;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="teamSize" value={effectiveTeamSize} />
      <input
        type="hidden"
        name="teamFormat"
        value={format === "team" ? serializeTeamFormat(teamFormat) : "[]"}
      />

      <div>
        <label htmlFor="tpl-name" className="label">Nama template</label>
        <input id="tpl-name" name="name" required placeholder="Liga Beregu 5 Match" className="field" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="tpl-format" className="label">Format</label>
          <select
            id="tpl-format"
            name="format"
            value={format}
            onChange={(event) => {
              const next = event.target.value;
              setFormat(next);
              if (next === "team" && teamFormat.length === 0) {
                setTeamFormat(DEFAULT_TEAM_FORMAT.map((slot) => ({ ...slot })));
              }
            }}
            className="field"
          >
            <option value="team">Team / beregu</option>
            <option value="doubles">Doubles</option>
            <option value="singles">Singles</option>
            <option value="mixed">Mixed doubles</option>
          </select>
        </div>
        <div>
          <label htmlFor="tpl-best-of" className="label">Best of</label>
          <select id="tpl-best-of" name="bestOf" defaultValue={5} className="field">
            <option value={1}>Best of 1</option>
            <option value={3}>Best of 3</option>
            <option value={5}>Best of 5</option>
          </select>
        </div>
        <div>
          <label htmlFor="tpl-points" className="label">Poin menang</label>
          <select id="tpl-points" name="pointsToWin" defaultValue={21} className="field">
            <option value={11}>11</option>
            <option value={15}>15</option>
            <option value={21}>21</option>
          </select>
        </div>
        <div>
          <label htmlFor="tpl-max" className="label">Maks {format === "team" ? "tim" : "peserta"}</label>
          <input id="tpl-max" name="maxParticipants" type="number" min={4} max={128} defaultValue={8} className="field" />
        </div>
      </div>

      {format === "team" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="label mb-0">Susunan match per tim</p>
            <span className="text-[10px] text-zinc-600">{quota.total} pemain / tim</span>
          </div>
          <TeamFormatBuilder slots={teamFormat} onChange={setTeamFormat} />
          <p className="text-[10px] leading-relaxed text-zinc-600">
            Template team bisa dipakai saat membuat turnamen. Setelah turnamen dibuat, admin dapat randomize tim dengan
            kuota {quota.male} putra + {quota.female} putri per tim.
          </p>
        </div>
      )}

      <div>
        <label htmlFor="tpl-desc" className="label">Deskripsi</label>
        <textarea
          id="tpl-desc"
          name="description"
          rows={2}
          placeholder="3 ganda putra (A/B/C), ganda campuran, ganda putri — 10 pemain per tim."
          className="field resize-none"
        />
      </div>

      {state?.error && <Alert tone="error">{state.error}</Alert>}

      <SubmitButton className="w-full" pendingText="Menyimpan template...">
        <Trophy className="size-4" /> Simpan template
      </SubmitButton>
    </form>
  );
}

export function CreateRewardForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(createRewardAction, null);
  const [kind, setKind] = useState<"frame" | "title" | "pet" | "background">("title");

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="r-name" className="label">Nama item</label>
        <input id="r-name" name="name" required placeholder="Golden Ace / Net Ninja / Bird" className="field" />
        <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-600">
          Kalau payload punya nama bawaan (frame, pet, banner, atau title seed), nama otomatis memakai nama bawaan.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="r-kind" className="label">Tipe item</label>
          <select
            id="r-kind"
            name="kind"
            value={kind}
            onChange={(event) => setKind(event.target.value as "frame" | "title" | "pet" | "background")}
            className="field"
          >
            <option value="frame">Frame avatar</option>
            <option value="title">Special title</option>
            <option value="pet">Pet</option>
            <option value="background">Profile banner</option>
          </select>
        </div>
        <div>
          <label htmlFor="r-rarity" className="label">Rarity</label>
          <select id="r-rarity" name="rarity" defaultValue="common" className="field">
            {Object.entries(RARITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="r-payload" className="label">
          {kind === "frame"
            ? "Style frame"
            : kind === "title"
              ? "Teks title"
              : kind === "pet"
                ? "Pilih pet"
                : "Tema animasi banner"}
        </label>
        {kind === "frame" ? (
          <select id="r-payload" name="payload" className="field">
            {FRAME_KEYS.map((key) => (
              <option key={key} value={key}>{FRAME_STYLES[key].label}</option>
            ))}
          </select>
        ) : kind === "title" ? (
          <input
            id="r-payload"
            name="payload"
            required
            maxLength={24}
            placeholder="Contoh: Net Ninja"
            className="field"
          />
        ) : kind === "pet" ? (
          <div>
            <select id="r-payload" name="payload" className="field">
              {PET_KEYS.map((key) => (
                <option key={key} value={key}>
                  {PETS[key].emoji} {PETS[key].name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-600">
              Pilih spesies. Satu item mencakup semua variannya (mis. Bird = pigeon, seagull, parrot,
              cockatoo). Varian tampil otomatis per member.
            </p>
          </div>
        ) : (
          <div>
            <select id="r-payload" name="payload" className="field">
              {BANNER_THEME_KEYS.map((key) => (
                <option key={key} value={key}>
                  {BANNER_THEMES[key].emoji} {BANNER_THEMES[key].label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-600">
              Setelah redeem, member bisa upload foto sendiri. Animasi tema ini tampil sebagai overlay di atas foto.
            </p>
          </div>
        )}
        {kind === "frame" && (
          <p className="mt-1.5 text-[10px] text-zinc-600">
            Preview frame: {FRAME_STYLES.neon.label} dan lainnya tersedia otomatis di toko.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="r-cost" className="label">Harga (poin)</label>
        <input id="r-cost" name="costPoints" type="number" min={10} defaultValue={150} className="field" />
      </div>

      <div>
        <label htmlFor="r-desc" className="label">Deskripsi</label>
        <textarea id="r-desc" name="description" rows={2} placeholder="Ceritakan tampilan item ini..." className="field resize-none" />
      </div>

      {state?.error && <Alert tone="error">{state.error}</Alert>}

      <SubmitButton className="w-full" pendingText="Menambahkan...">
        <Plus className="size-4" /> Tambah item
      </SubmitButton>
    </form>
  );
}
