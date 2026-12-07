import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  CalendarDays,
  Check,
  Clock,
  ExternalLink,
  LayoutGrid,
  MapPin,
  Minus,
  Monitor,
  Package,
  Pencil,
  PlayCircle,
  Plus,
  ReceiptText,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Swords,
  Trash2,
  UserPlus,
  UserX,
  Users,
  XCircle,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { RecordMatchForm } from "@/components/admin/forms";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { MatchRow } from "@/components/match-card";
import { Alert, buttonStyles } from "@/components/ui";
import {
  addSessionGuestAction,
  changeSessionCourtCountAction,
  createSessionRoundAction,
  deleteSessionExpenseAction,
  deleteSessionRoundAction,
  logSessionExpenseAction,
  markAttendanceAction,
  markNoShowAction,
  removeSessionGuestAction,
  saveCourtAssignmentsAction,
  saveSessionRoundAssignmentsAction,
  setSessionFineStatusAction,
  setSessionNoShowFineAction,
  setSessionStatusAction,
} from "@/lib/actions/admin";
import {
  getApprovedUsers,
  getSession,
  getSessionCourtAssignments,
  getSessionExpenses,
  getSessionFines,
  getSessionGuests,
  getSessionMatches,
  getSessionRounds,
} from "@/lib/queries";
import { FINE_STATUS_LABELS, FINE_STATUS_STYLES } from "@/lib/fines";
import { getGameNumberMap } from "@/lib/session-games";
import { LEVEL_LABELS, SESSION_STATUS_LABELS } from "@/lib/tiers";
import { cn, formatDate, formatRupiah, formatTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelola Sesi" };

const STATUS_STYLES: Record<string, string> = {
  open: "bg-neon/15 text-neon border-neon/30",
  closed: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  completed: "bg-white/5 text-zinc-400 border-white/10",
  cancelled: "bg-rose-500/15 text-rose-300 border-rose-400/30",
};

const PLAYER_STATUS_LABELS: Record<string, string> = {
  joined: "Terdaftar",
  waitlist: "Waitlist",
  attended: "Hadir",
  absent: "Tidak hadir",
  cancelled: "Batal",
};

export default async function AdminSessionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string; round?: string; court?: string }>;
}) {
  const { id } = await params;
  const { ok, error, round, court } = await searchParams;
  const session = getSession(Number(id));
  if (!session) notFound();

  const matches = getSessionMatches(session.id);
  const allUsers = getApprovedUsers();
  const joined = session.players.filter((player) => player.status === "joined" || player.status === "attended");
  const attendedCount = session.players.filter((player) => player.status === "attended").length;
  const matchPlayers = joined.map((player) => ({ id: player.id, name: player.name, mmr: player.mmr }));
  const presentIds = new Set(session.players.map((player) => player.id));
  const addable = allUsers.filter((user) => !presentIds.has(user.id));
  const expenses = getSessionExpenses(session.id);
  const guests = getSessionGuests(session.id);
  const fines = getSessionFines(session.id);
  const courtAssignments = getSessionCourtAssignments(session.id);
  const rounds = getSessionRounds(session.id);
  const gameNumbers = getGameNumberMap(rounds, session.court_count);
  const totalGames = gameNumbers.size;
  const selectedRound = round ? rounds.find((item) => String(item.id) === round) : undefined;
  const selectedCourtNo = Number(court);
  const prefillAssignments =
    selectedRound && Number.isInteger(selectedCourtNo)
      ? selectedRound.assignments
          .filter((assignment) => assignment.court_no === selectedCourtNo)
          .sort((a, b) => a.slot - b.slot)
      : [];
  const prefillPlayers = prefillAssignments.map((assignment) => assignment.user_id);
  const prefillCourtNo = prefillPlayers.length === 4 ? selectedCourtNo : undefined;
  const courtAssignmentMap = new Map(
    courtAssignments.map((assignment) => [`${assignment.court_no}-${assignment.slot}`, assignment]),
  );
  const fineByUser = new Map(fines.map((fine) => [fine.user_id, fine]));
  const unpaidFines = fines.filter((fine) => fine.status === "unpaid");
  const unpaidFineTotal = unpaidFines.reduce((sum, fine) => sum + fine.amount, 0);
  const totalExpense = expenses.reduce((sum, expense) => sum + expense.total_cost, 0);
  const shuttleCount = expenses
    .filter((expense) => expense.kind === "shuttlecock")
    .reduce((sum, expense) => sum + expense.quantity, 0);
  const payerCount = attendedCount + guests.length || joined.length || 1;
  const perPlayer = Math.ceil(totalExpense / payerCount);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/sessions" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-white">
          <ArrowLeft className="size-4" /> Semua sesi
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/sessions/${session.id}/dashboard`}
            className={cn(buttonStyles.dark, "px-3 py-1.5 text-[11px]")}
          >
            <Monitor className="size-3.5" /> Dashboard game
          </Link>
          <Link href={`/sessions/${session.id}`} className="text-xs font-semibold text-zinc-400 hover:text-neon">
            Lihat halaman publik →
          </Link>
          <Link
            href={`/admin/sessions/${session.id}/edit`}
            className={cn(buttonStyles.dark, "px-3 py-1.5 text-[11px]")}
          >
            <Pencil className="size-3.5" /> Edit jadwal
          </Link>
        </div>
      </div>

      {ok && <Alert tone="success">{ok}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <section className="surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider", STATUS_STYLES[session.status])}>
                {SESSION_STATUS_LABELS[session.status]}
              </span>
              <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                {LEVEL_LABELS[session.level]}
              </span>
            </div>
            <h1 className="display mt-3 text-4xl leading-none text-white sm:text-5xl">{session.title}</h1>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5 text-neon" /> {formatDate(session.date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-neon" /> {formatTime(session.start_time)}–{formatTime(session.end_time)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-neon" /> {session.venue} {session.court && `· ${session.court}`}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5 text-neon" /> {session.joinedCount}/{session.capacity} · {attendedCount} hadir
                {guests.length > 0 && ` · ${guests.length} guest`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {session.status !== "open" && (
              <form action={setSessionStatusAction}>
                <input type="hidden" name="sessionId" value={session.id} />
                <input type="hidden" name="status" value="open" />
                <button type="submit" className={buttonStyles.outline}>Buka pendaftaran</button>
              </form>
            )}
            {session.status === "open" && (
              <form action={setSessionStatusAction}>
                <input type="hidden" name="sessionId" value={session.id} />
                <input type="hidden" name="status" value="closed" />
                <button type="submit" className={buttonStyles.dark}>Tutup pendaftaran</button>
              </form>
            )}
            <form action={setSessionStatusAction}>
              <input type="hidden" name="sessionId" value={session.id} />
              <input type="hidden" name="status" value="completed" />
              <ConfirmSubmit message="Tandai sesi ini selesai?" className={cn(buttonStyles.primary, "px-4 py-2 text-xs")}>
                <Check className="size-3.5" /> Selesai
              </ConfirmSubmit>
            </form>
            <form action={setSessionStatusAction}>
              <input type="hidden" name="sessionId" value={session.id} />
              <input type="hidden" name="status" value="cancelled" />
              <ConfirmSubmit message="Batalkan sesi ini? Peserta tidak otomatis mendapat notifikasi." className={cn(buttonStyles.danger, "px-4 py-2 text-xs")}>
                <XCircle className="size-3.5" /> Batalkan
              </ConfirmSubmit>
            </form>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <section className="surface p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="size-4 text-neon" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Peserta & kehadiran</h2>
              </div>
              <span className="text-xs text-zinc-500">{session.players.length} terdaftar</span>
            </div>

            {session.players.length > 0 ? (
              <div className="mt-4 space-y-1.5">
                {session.players.map((player) => {
                  const fine = fineByUser.get(player.id);
                  return (
                    <div
                      key={player.id}
                      className="flex flex-wrap items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2"
                    >
                      <Avatar name={player.name} color={player.avatar_color} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-white">{player.name}</p>
                        <p className="text-[10px] text-zinc-500">
                          {player.mmr} MMR ·{" "}
                          <span
                            className={cn(
                              player.status === "attended"
                                ? "text-emerald-400"
                                : player.status === "waitlist"
                                  ? "text-amber-400"
                                  : player.status === "absent"
                                    ? "text-rose-400"
                                    : "text-zinc-500",
                            )}
                          >
                            {PLAYER_STATUS_LABELS[player.status ?? ""] ?? player.status ?? "-"}
                          </span>
                          {player.status === "waitlist" && " · tidak kena denda"}
                        </p>
                        {fine && (
                          <span
                            className={cn(
                              "mt-1 inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold",
                              FINE_STATUS_STYLES[fine.status],
                            )}
                          >
                            Denda {formatRupiah(fine.amount)} · {FINE_STATUS_LABELS[fine.status]}
                          </span>
                        )}
                      </div>
                      <div className="ml-auto flex flex-wrap items-center gap-1.5">
                        {player.status === "attended" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-300">
                            <Check className="size-3" /> Hadir
                          </span>
                        ) : player.status === "cancelled" ? (
                          <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase text-zinc-500">
                            Batal
                          </span>
                        ) : (
                          <>
                            <form action={markAttendanceAction}>
                              <input type="hidden" name="sessionId" value={session.id} />
                              <input type="hidden" name="userId" value={player.id} />
                              <button
                                type="submit"
                                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-zinc-300 transition hover:border-emerald-400/30 hover:text-emerald-300"
                              >
                                {fine?.status === "unpaid" ? "Hadir (hapus denda)" : "Hadir +10"}
                              </button>
                            </form>
                            {player.status === "joined" && (
                              <form action={markNoShowAction}>
                                <input type="hidden" name="sessionId" value={session.id} />
                                <input type="hidden" name="userId" value={player.id} />
                                <ConfirmSubmit
                                  message={`Tandai ${player.name} tidak hadir?${
                                    session.no_show_fine > 0
                                      ? ` Denda ${formatRupiah(session.no_show_fine)} akan dibuat.`
                                      : ""
                                  }`}
                                  className="rounded-full border border-rose-500/20 bg-rose-500/5 px-2.5 py-1 text-[10px] font-semibold text-rose-300 transition hover:bg-rose-500/10"
                                >
                                  <UserX className="size-3" /> Tidak hadir
                                </ConfirmSubmit>
                              </form>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-zinc-600">
                Belum ada peserta.
              </p>
            )}

            {addable.length > 0 ? (
              <form action={markAttendanceAction} className="mt-4 flex flex-wrap items-end gap-2 rounded-xl border border-white/5 bg-black/20 p-3">
                <input type="hidden" name="sessionId" value={session.id} />
                <div className="min-w-0 flex-1">
                  <label htmlFor="walkin" className="label">Walk-in anggota (tidak daftar)</label>
                  <select id="walkin" name="userId" className="field text-xs" required>
                    <option value="">Pilih anggota...</option>
                    {addable.map((user) => (
                      <option key={user.id} value={user.id}>{user.name}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className={buttonStyles.dark}>
                  <UserPlus className="size-3.5" /> Hadirkan
                </button>
              </form>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 px-3 py-3 text-[11px] text-zinc-600">
                Semua anggota approved sudah tercatat di sesi ini.
              </p>
            )}

            <form action={addSessionGuestAction} className="mt-3 flex flex-wrap items-end gap-2 rounded-xl border border-sky-400/15 bg-sky-400/[0.03] p-3">
              <input type="hidden" name="sessionId" value={session.id} />
              <div className="min-w-0 flex-1">
                <label htmlFor="guest-name" className="label">Guest / non-anggota yang main</label>
                <input id="guest-name" name="name" required maxLength={60} placeholder="Nama guest" className="field text-xs" />
              </div>
              <div className="w-full sm:w-48">
                <label htmlFor="guest-note" className="label">Catatan (opsional)</label>
                <input id="guest-note" name="note" maxLength={120} placeholder="Teman Budi" className="field text-xs" />
              </div>
              <button type="submit" className={buttonStyles.outline}>
                <UserPlus className="size-3.5" /> Tambah guest
              </button>
            </form>

            {guests.length > 0 && (
              <div className="mt-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                    Guest sesi ini
                  </p>
                  <span className="text-[10px] text-zinc-600">{guests.length} orang · ikut pembagian biaya</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {guests.map((guest) => (
                    <div
                      key={guest.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/5 bg-black/20 py-0.5 pl-2 pr-1 text-[10px] text-zinc-300"
                    >
                      <span className="font-semibold">{guest.name}</span>
                      {guest.note && <span className="text-zinc-600">· {guest.note}</span>}
                      <form action={removeSessionGuestAction}>
                        <input type="hidden" name="sessionId" value={session.id} />
                        <input type="hidden" name="guestId" value={guest.id} />
                        <button
                          type="submit"
                          title="Hapus guest"
                          className="grid size-5 place-items-center rounded-full text-zinc-600 transition hover:bg-rose-500/10 hover:text-rose-300"
                        >
                          <Trash2 className="size-2.5" />
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {rounds.length === 0 && (
          <section className="surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <LayoutGrid className="size-4 text-neon" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Pembagian lapangan</h2>
              </div>
              <span className="text-xs text-zinc-500">
                {session.court_count} lapangan · 4 pemain/lapangan
              </span>
              <div className="flex items-center gap-1.5">
                <form action={changeSessionCourtCountAction}>
                  <input type="hidden" name="sessionId" value={session.id} />
                  <input type="hidden" name="delta" value="-1" />
                  <ConfirmSubmit
                    message="Kurangi 1 lapangan? Assignment di lapangan terakhir akan dihapus."
                    disabled={session.court_count <= 1}
                    className="grid size-7 place-items-center rounded-full border border-white/10 bg-white/5 text-zinc-400 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                  >
                    <Minus className="size-3.5" />
                  </ConfirmSubmit>
                </form>
                <form action={changeSessionCourtCountAction}>
                  <input type="hidden" name="sessionId" value={session.id} />
                  <input type="hidden" name="delta" value="1" />
                  <button
                    type="submit"
                    disabled={session.court_count >= 12}
                    className="inline-flex items-center gap-1 rounded-full border border-neon/30 bg-neon/10 px-2.5 py-1 text-[10px] font-bold text-neon transition hover:bg-neon/15 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="size-3" /> Tambah lapangan
                  </button>
                </form>
              </div>
            </div>

            <p className="mt-2 text-[10px] leading-relaxed text-zinc-600">
              Ini lineup awal/snapshot. Untuk sesi dengan pemain bergantian, gunakan panel{" "}
              <span className="text-zinc-400">Rotasi babak</span> di bawah.
            </p>

            {joined.length > 0 ? (
              <form action={saveCourtAssignmentsAction} className="mt-4 space-y-3">
                <input type="hidden" name="sessionId" value={session.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  {Array.from({ length: session.court_count }, (_, index) => index + 1).map((courtNo) => (
                    <div key={courtNo} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                        Lapangan {courtNo}
                      </p>
                      <div className="mt-2 space-y-2">
                        {[1, 2, 3, 4].map((slot) => {
                          const current = courtAssignmentMap.get(`${courtNo}-${slot}`);
                          return (
                            <div key={slot}>
                              <label className="mb-1 block text-[9px] font-semibold uppercase tracking-wide text-zinc-600">
                                Slot {slot}
                              </label>
                              <select
                                name={`court-${courtNo}-slot-${slot}`}
                                defaultValue={current?.user_id ?? ""}
                                className="field py-2 text-xs"
                              >
                                <option value="">Kosong</option>
                                {joined.map((player) => (
                                  <option key={player.id} value={player.id}>
                                    {player.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] leading-relaxed text-zinc-600">
                  Isi 4 pemain per lapangan. Satu pemain hanya boleh masuk satu slot. Kosongkan slot kalau belum lengkap.
                </p>
                <button type="submit" className={cn(buttonStyles.primary, "w-full sm:w-auto")}>
                  <LayoutGrid className="size-4" /> Simpan pembagian lapangan
                </button>
              </form>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-zinc-600">
                Belum ada peserta terdaftar/hadir untuk ditempatkan di lapangan.
              </p>
            )}
          </section>
          )}

          <section className="surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <RefreshCw className="size-4 text-sky-300" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Game session</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-zinc-500">
                  {rounds.length} slot · {totalGames} game · {session.court_count} lapangan
                </span>
                <form action={changeSessionCourtCountAction}>
                  <input type="hidden" name="sessionId" value={session.id} />
                  <input type="hidden" name="delta" value="-1" />
                  <ConfirmSubmit
                    message="Kurangi 1 lapangan? Assignment di lapangan terakhir akan dihapus."
                    disabled={session.court_count <= 1}
                    className="grid size-7 place-items-center rounded-full border border-white/10 bg-white/5 text-zinc-400 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                  >
                    <Minus className="size-3.5" />
                  </ConfirmSubmit>
                </form>
                <form action={changeSessionCourtCountAction}>
                  <input type="hidden" name="sessionId" value={session.id} />
                  <input type="hidden" name="delta" value="1" />
                  <button
                    type="submit"
                    disabled={session.court_count >= 12}
                    className="inline-flex items-center gap-1 rounded-full border border-neon/30 bg-neon/10 px-2.5 py-1 text-[10px] font-bold text-neon transition hover:bg-neon/15 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="size-3" /> Lapangan
                  </button>
                </form>
              </div>
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-600">
              Untuk sistem gantian: buat slot/babak, isi 4 pemain per lapangan, lalu simpan.{" "}
              {totalGames > 0 ? (
                <>
                  Nomor <span className="text-zinc-400">Game 1–{totalGames}</span> dihitung otomatis dari urutan
                  lapangan yang terisi.
                </>
              ) : (
                "Nomor game akan muncul otomatis setelah lapangan terisi."
              )}
            </p>

            <form action={createSessionRoundAction} className="mt-3 grid gap-2 rounded-xl border border-white/5 bg-black/20 p-3 sm:grid-cols-[minmax(0,1fr)_6.5rem_6.5rem_auto]">
              <input type="hidden" name="sessionId" value={session.id} />
              <div>
                <label htmlFor="round-label" className="label">Label babak</label>
                <input id="round-label" name="label" maxLength={60} placeholder="Babak 1 / 19:00–19:40" className="field text-xs" />
              </div>
              <div>
                <label htmlFor="round-start" className="label">Mulai</label>
                <input id="round-start" name="startTime" type="time" className="field text-xs" />
              </div>
              <div>
                <label htmlFor="round-end" className="label">Selesai</label>
                <input id="round-end" name="endTime" type="time" className="field text-xs" />
              </div>
              <button type="submit" className={buttonStyles.dark}>
                <Plus className="size-3.5" /> Tambah babak
              </button>
            </form>

            {rounds.length > 0 ? (
              <div className="mt-3 space-y-2">
                {rounds.map((round, index) => {
                  const roundMap = new Map(
                    round.assignments.map((assignment) => [
                      `${assignment.court_no}-${assignment.slot}`,
                      assignment,
                    ]),
                  );
                  return (
                    <details
                      key={round.id}
                      open={index === 0}
                      className="rounded-xl border border-white/5 bg-white/[0.02]"
                    >
                      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 px-3 py-2.5">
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
                        <span className="text-[10px] text-zinc-500">{round.assignments.length} pemain</span>
                      </summary>
                      <div className="border-t border-white/5 p-3">
                        <form action={saveSessionRoundAssignmentsAction} className="space-y-3">
                          <input type="hidden" name="sessionId" value={session.id} />
                          <input type="hidden" name="roundId" value={round.id} />
                          <div className="grid gap-3 sm:grid-cols-2">
                            {Array.from({ length: session.court_count }, (_, courtIndex) => courtIndex + 1).map(
                              (courtNo) => (
                                <div key={courtNo} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                                      Lapangan {courtNo}
                                    </p>
                                    {gameNumbers.has(`${round.id}-${courtNo}`) && (
                                      <span className="rounded-full bg-sky-400/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-sky-300">
                                        Game {gameNumbers.get(`${round.id}-${courtNo}`)}
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-2 space-y-2">
                                    {[1, 2, 3, 4].map((slot) => {
                                      const current = roundMap.get(`${courtNo}-${slot}`);
                                      return (
                                        <div key={slot}>
                                          <label className="mb-1 block text-[9px] font-semibold uppercase tracking-wide text-zinc-600">
                                            Slot {slot}
                                          </label>
                                          <select
                                            name={`round-${round.id}-court-${courtNo}-slot-${slot}`}
                                            defaultValue={current?.user_id ?? ""}
                                            className="field py-2 text-xs"
                                          >
                                            <option value="">Kosong</option>
                                            {joined.map((player) => (
                                              <option key={player.id} value={player.id}>
                                                {player.name}
                                              </option>
                                            ))}
                                          </select>
                                        </div>
                                      );
                                    })}
                                  </div>
                                  {round.assignments.some((assignment) => assignment.court_no === courtNo) && (
                                    <Link
                                      href={`/admin/sessions/${session.id}?round=${round.id}&court=${courtNo}#catat-match`}
                                      className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold text-neon hover:underline"
                                    >
                                      Catat hasil game ini →
                                    </Link>
                                  )}
                                </div>
                              ),
                            )}
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <button type="submit" className={buttonStyles.primary}>
                              <Check className="size-3.5" /> Simpan babak
                            </button>
                            <p className="text-[10px] text-zinc-600">Satu pemain hanya boleh muncul sekali per babak.</p>
                          </div>
                        </form>
                        <form action={deleteSessionRoundAction} className="mt-2">
                          <input type="hidden" name="sessionId" value={session.id} />
                          <input type="hidden" name="roundId" value={round.id} />
                          <ConfirmSubmit
                            message={`Hapus ${round.label || `Babak ${round.round_no}`}?`}
                            className={cn(buttonStyles.danger, "px-3 py-1.5 text-[10px]")}
                          >
                            <Trash2 className="size-3" /> Hapus babak
                          </ConfirmSubmit>
                        </form>
                      </div>
                    </details>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-zinc-600">
                Belum ada babak. Tambahkan babak pertama untuk mulai mencatat rotasi.
              </p>
            )}
          </section>

          <section className="surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Banknote className="size-4 text-amber-300" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Denda no-show</h2>
              </div>
              <span className="text-xs text-zinc-500">
                {unpaidFines.length} belum lunas · {formatRupiah(unpaidFineTotal)}
              </span>
            </div>

            <form action={setSessionNoShowFineAction} className="mt-3 flex flex-wrap items-end gap-2 rounded-xl border border-white/5 bg-black/20 p-3">
              <input type="hidden" name="sessionId" value={session.id} />
              <div className="min-w-0 flex-1">
                <label htmlFor="no-show-fine" className="label">Nominal denda per no-show</label>
                <input
                  id="no-show-fine"
                  name="amount"
                  type="number"
                  min={0}
                  max={1_000_000}
                  step={5000}
                  defaultValue={session.no_show_fine}
                  className="field text-xs"
                />
              </div>
              <button type="submit" className={buttonStyles.dark}>
                <Banknote className="size-3.5" /> Simpan nominal
              </button>
            </form>

            <p className="mt-2 text-[10px] leading-relaxed text-zinc-600">
              Denda dibuat otomatis saat peserta berstatus <span className="text-zinc-400">Terdaftar</span> ditandai{" "}
              <span className="text-rose-300">Tidak hadir</span>. Waitlist tidak dikenai denda. Mengubah nominal juga
              memperbarui denda yang belum dibayar; denda lunas/dibebaskan tidak diubah.
            </p>

            {fines.length > 0 ? (
              <div className="mt-3 space-y-2">
                {fines.map((fine) => (
                  <div
                    key={fine.id}
                    className="flex flex-wrap items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2"
                  >
                    <Avatar name={fine.user_name} color={fine.user_avatar_color} size="xs" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">{fine.user_name}</p>
                      <p className="text-[10px] text-zinc-500">
                        {formatRupiah(fine.amount)} · {fine.reason}
                        {fine.paid_at && ` · dibayar ${formatDate(fine.paid_at.slice(0, 10))}`}
                      </p>
                    </div>
                    <span className={cn("rounded-full border px-2 py-0.5 text-[9px] font-bold", FINE_STATUS_STYLES[fine.status])}>
                      {FINE_STATUS_LABELS[fine.status]}
                    </span>
                    {fine.status === "unpaid" ? (
                      <>
                        <form action={setSessionFineStatusAction}>
                          <input type="hidden" name="sessionId" value={session.id} />
                          <input type="hidden" name="fineId" value={fine.id} />
                          <input type="hidden" name="status" value="paid" />
                          <button type="submit" className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20">
                            Tandai lunas
                          </button>
                        </form>
                        <form action={setSessionFineStatusAction}>
                          <input type="hidden" name="sessionId" value={session.id} />
                          <input type="hidden" name="fineId" value={fine.id} />
                          <input type="hidden" name="status" value="waived" />
                          <button type="submit" className="rounded-full border border-sky-500/20 bg-sky-500/5 px-2.5 py-1 text-[10px] font-semibold text-sky-300 transition hover:bg-sky-500/10">
                            Bebaskan
                          </button>
                        </form>
                      </>
                    ) : (
                      <form action={setSessionFineStatusAction}>
                        <input type="hidden" name="sessionId" value={session.id} />
                        <input type="hidden" name="fineId" value={fine.id} />
                        <input type="hidden" name="status" value="unpaid" />
                        <button type="submit" className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-zinc-300 transition hover:bg-white/10">
                          Aktifkan lagi
                        </button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-zinc-600">
                Belum ada denda. Tandai peserta terdaftar sebagai tidak hadir untuk membuat denda otomatis.
              </p>
            )}
          </section>

          <section className="surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ReceiptText className="size-4 text-neon" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Pemakaian bola & biaya</h2>
              </div>
              <span className="text-xs text-zinc-500">{expenses.length} catatan</span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-white/5 bg-black/20 p-2.5 text-center">
                <Package className="mx-auto size-4 text-amber-300" />
                <p className="display mt-1 text-2xl leading-none text-white">{shuttleCount}</p>
                <p className="text-[9px] uppercase tracking-wide text-zinc-500">Bola (pcs)</p>
              </div>
              <div className="rounded-xl border border-white/5 bg-black/20 p-2.5 text-center">
                <ReceiptText className="mx-auto size-4 text-neon" />
                <p className="display mt-1 text-xl leading-none text-white">{formatRupiah(totalExpense)}</p>
                <p className="text-[9px] uppercase tracking-wide text-zinc-500">Total biaya</p>
              </div>
              <div className="rounded-xl border border-white/5 bg-black/20 p-2.5 text-center">
                <Users className="mx-auto size-4 text-sky-300" />
                <p className="display mt-1 text-xl leading-none text-white">{formatRupiah(perPlayer)}</p>
                <p className="text-[9px] uppercase tracking-wide text-zinc-500">/ pemain ({payerCount})</p>
              </div>
            </div>

            {expenses.length > 0 ? (
              <div className="mt-4 space-y-2">
                {expenses.map((expense) => (
                  <div key={expense.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase text-zinc-400">
                      {expense.kind === "shuttlecock" ? "Bola" : expense.kind === "court" ? "Court" : "Lainnya"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">{expense.description}</p>
                      <p className="text-[10px] text-zinc-500">
                        {expense.quantity} {expense.unit} × {formatRupiah(expense.unit_cost)} ·{" "}
                        {expense.paid_by_name ? `dibayar ${expense.paid_by_name}` : "kas klub"}
                        {expense.note && ` · ${expense.note}`}
                      </p>
                    </div>
                    <p className="text-xs font-bold text-amber-300">{formatRupiah(expense.total_cost)}</p>
                    <form action={deleteSessionExpenseAction}>
                      <input type="hidden" name="expenseId" value={expense.id} />
                      <input type="hidden" name="sessionId" value={session.id} />
                      <ConfirmSubmit
                        message={`Hapus catatan ${expense.description}?`}
                        className="grid size-7 place-items-center rounded-full text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-300"
                      >
                        <Trash2 className="size-3.5" />
                      </ConfirmSubmit>
                    </form>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-zinc-600">
                Belum ada catatan pemakaian bola atau biaya sesi.
              </p>
            )}

            <form action={logSessionExpenseAction} className="mt-4 rounded-xl border border-white/5 bg-black/20 p-3">
              <input type="hidden" name="sessionId" value={session.id} />
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">Catat pemakaian</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <label htmlFor="expense-kind" className="label">Jenis</label>
                  <select id="expense-kind" name="kind" className="field text-xs" defaultValue="shuttlecock">
                    <option value="shuttlecock">Shuttlecock</option>
                    <option value="court">Sewa court</option>
                    <option value="other">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="expense-description" className="label">Deskripsi</label>
                  <input id="expense-description" name="description" required maxLength={80} placeholder="Yonex AS-30" className="field text-xs" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="expense-quantity" className="label">Jumlah</label>
                    <input id="expense-quantity" name="quantity" type="number" min={1} defaultValue={1} required className="field text-xs" />
                  </div>
                  <div>
                    <label htmlFor="expense-unit" className="label">Satuan</label>
                    <select id="expense-unit" name="unit" className="field text-xs" defaultValue="pcs">
                      <option value="pcs">pcs</option>
                      <option value="tube">tube</option>
                      <option value="jam">jam</option>
                      <option value="pak">pak</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="expense-cost" className="label">Harga / satuan (Rp)</label>
                  <input id="expense-cost" name="unitCost" type="number" min={0} defaultValue={35000} required className="field text-xs" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="expense-paidby" className="label">Dibayar oleh</label>
                  <select id="expense-paidby" name="paidBy" className="field text-xs" defaultValue="">
                    <option value="">Kas klub</option>
                    {allUsers.map((user) => (
                      <option key={user.id} value={user.id}>{user.name}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="expense-note" className="label">Catatan (opsional)</label>
                  <input id="expense-note" name="note" maxLength={200} placeholder="Sisa 2 bola, dibagi rata" className="field text-xs" />
                </div>
              </div>
              <button type="submit" className={cn(buttonStyles.dark, "mt-3 w-full")}>
                <Plus className="size-4" /> Simpan pemakaian
              </button>
            </form>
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
              <p className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-zinc-600">
                Belum ada match tercatat untuk sesi ini.
              </p>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section id="catat-match" className="surface scroll-mt-24 p-5">
            <div className="mb-4 flex items-center gap-2">
              <PlayCircle className="size-4 text-neon" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">Catat hasil game</h2>
            </div>
            <p className="mb-3 text-[10px] leading-relaxed text-zinc-600">
              Klik <span className="text-zinc-400">Catat hasil game ini</span> di board game agar 4 pemain dan
              lapangan terisi otomatis.
            </p>
            <RecordMatchForm
              sessionId={session.id}
              players={matchPlayers}
              courts={session.court_count}
              allowCasual
              defaultPlayers={prefillPlayers.length === 4 ? prefillPlayers : undefined}
              defaultCourtNo={prefillCourtNo}
            />
          </section>

          <section className="surface-soft p-5">
            <div className="flex items-center gap-2">
              <Settings2 className="size-4 text-zinc-400" />
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">Info admin</p>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <p className="flex justify-between text-zinc-500">
                <span>Kapasitas</span><span className="text-white">{session.capacity} pemain</span>
              </p>
              <p className="flex justify-between text-zinc-500">
                <span>Lapangan</span><span className="text-white">{session.court_count}</span>
              </p>
              <p className="flex justify-between text-zinc-500">
                <span>Waitlist</span><span className="text-white">{session.waitlistCount}</span>
              </p>
              <p className="flex justify-between text-zinc-500">
                <span>Hadir</span><span className="text-white">{attendedCount}</span>
              </p>
              <p className="flex justify-between text-zinc-500">
                <span>Guest</span><span className="text-white">{guests.length}</span>
              </p>
              <p className="flex justify-between text-zinc-500">
                <span>Denda no-show</span><span className="text-white">{formatRupiah(session.no_show_fine)}</span>
              </p>
              <p className="flex justify-between text-zinc-500">
                <span>Denda belum lunas</span><span className="text-amber-300">{formatRupiah(unpaidFineTotal)}</span>
              </p>
              <p className="flex justify-between text-zinc-500">
                <span>Match</span><span className="text-white">{matches.length}</span>
              </p>
            </div>
            {session.address && (
              <p className="mt-3 rounded-lg border border-white/5 bg-black/20 p-2.5 text-[11px] text-zinc-400">
                <span className="block text-[8px] font-bold uppercase tracking-wider text-zinc-600">Lokasi</span>
                {session.address}
                {session.map_url && (
                  <a
                    href={session.map_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 flex items-center gap-1 text-[10px] font-bold text-neon hover:underline"
                  >
                    <ExternalLink className="size-3" /> Buka Maps
                  </a>
                )}
              </p>
            )}
            {session.notes && (
              <p className="mt-3 rounded-lg border border-white/5 bg-black/20 p-2.5 text-[11px] italic text-zinc-500">
                “{session.notes}”
              </p>
            )}
            <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-zinc-600">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" /> Menandai hadir memberi +10 poin sekali per sesi.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
