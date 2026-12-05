import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const root = process.cwd();
const dataDir = path.join(root, "data");
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, "badminton.db");
for (const suffix of ["", "-wal", "-shm"]) {
  fs.rmSync(`${dbPath}${suffix}`, { force: true });
}

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA foreign_keys = ON;");
db.exec(fs.readFileSync(path.join(root, "src", "lib", "schema.sql"), "utf8"));

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function stamp(date, time = "20:00:00") {
  return `${date} ${time}`;
}

const adminPassword = hashPassword("admin123");
const memberPassword = hashPassword("member123");

const userRows = [
  {
    handle: "rian",
    name: "Rian Pratama",
    email: "admin@smashclub.id",
    role: "admin",
    mmr: 1660,
    color: "emerald",
    caption: "Coach & founder Smash Club. Senang lihat anggota naik level.",
    since: -180,
  },
  {
    handle: "budi",
    name: "Budi Santoso",
    email: "budi@smashclub.id",
    mmr: 1840,
    color: "lime",
    caption: "Doubles specialist. Jangan kasih bola pendek.",
    since: -160,
  },
  {
    handle: "rizky",
    name: "Rizky Pratama",
    email: "rizky@smashclub.id",
    mmr: 1770,
    color: "amber",
    caption: "Smash keras, netting tipis.",
    since: -155,
  },
  {
    handle: "andi",
    name: "Andi Wijaya",
    email: "andi@smashclub.id",
    mmr: 1690,
    color: "cyan",
    caption: "Main untuk senang-senang, serius kalau sudah match point.",
    since: -150,
  },
  {
    handle: "dimas",
    name: "Dimas Saputra",
    email: "dimas@smashclub.id",
    mmr: 1625,
    color: "violet",
    caption: "Pemain singles yang suka rally panjang.",
    since: -140,
  },
  {
    handle: "kevin",
    name: "Kevin Tan",
    email: "kevin@smashclub.id",
    mmr: 1560,
    color: "sky",
    caption: "Defense dulu, serang belakangan.",
    since: -130,
  },
  {
    handle: "fajar",
    name: "Fajar Nugroho",
    email: "fajar@smashclub.id",
    mmr: 1512,
    color: "rose",
    caption: "Shuttlecock hunter. Selalu bawa stok cadangan.",
    since: -120,
  },
  {
    handle: "michael",
    name: "Michael Sitorus",
    email: "michael@smashclub.id",
    mmr: 1445,
    color: "emerald",
    caption: "Pemain ganda yang andalkan placement.",
    since: -110,
  },
  {
    handle: "yoga",
    name: "Yoga Pratama",
    email: "yoga@smashclub.id",
    mmr: 1385,
    color: "lime",
    caption: "Masih belajar, tapi nggak pernah skip sesi.",
    since: -95,
  },
  {
    handle: "siti",
    name: "Siti Rahma",
    email: "siti@smashclub.id",
    mmr: 1310,
    color: "rose",
    caption: "Front player. Cepat, lincah, banyak ngobrol.",
    since: -80,
  },
  {
    handle: "putri",
    name: "Putri Dewi",
    email: "putri@smashclub.id",
    mmr: 1245,
    color: "violet",
    caption: "Suka mixed doubles dan jajanan setelah main.",
    since: -70,
  },
  {
    handle: "nadia",
    name: "Nadia Siregar",
    email: "nadia@smashclub.id",
    mmr: 1140,
    color: "cyan",
    caption: "Pemula antusias. Target: naik ke Silver.",
    since: -40,
  },
  {
    handle: "intan",
    name: "Intan Permata",
    email: "intan@smashclub.id",
    mmr: 985,
    color: "emerald",
    caption: "Baru gabung, siap belajar dari senior.",
    since: -20,
  },
];

const insertUser = db.prepare(
  `INSERT INTO users (name, email, password_hash, role, status, caption, avatar_color, points, mmr, created_at, approved_at)
   VALUES (?, ?, ?, ?, 'approved', ?, ?, 0, ?, ?, ?)`,
);

const ids = {};
for (const user of userRows) {
  const createdAt = stamp(dateOffset(user.since), "10:00:00");
  const id = Number(
    insertUser.run(
      user.name,
      user.email,
      user.role === "admin" ? adminPassword : memberPassword,
      user.role ?? "member",
      user.caption,
      user.color,
      user.mmr,
      createdAt,
      createdAt,
    ).lastInsertRowid,
  );
  ids[user.handle] = id;
}

const insertPending = db.prepare(
  `INSERT INTO users (name, email, password_hash, role, status, caption, avatar_color, points, mmr, created_at, approved_at)
   VALUES (?, ?, ?, 'member', 'pending', '', ?, 0, ?, ?, NULL)`,
);

insertPending.run("Teguh Firmansyah", "teguh@smashclub.id", memberPassword, "sky", 1030, stamp(dateOffset(-1), "15:20:00"));
insertPending.run("Clara Wijaya", "clara@smashclub.id", memberPassword, "violet", 880, stamp(dateOffset(-1), "18:45:00"));

const adminId = ids.rian;

function award(userId, amount, type, description, options = {}) {
  const createdAt = options.createdAt ?? stamp(dateOffset(0), "12:00:00");
  db.prepare(
    `INSERT INTO points_ledger (user_id, amount, type, description, session_id, match_id, redemption_id, created_at, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    userId,
    amount,
    type,
    description,
    options.sessionId ?? null,
    options.matchId ?? null,
    options.redemptionId ?? null,
    createdAt,
    options.createdBy ?? adminId,
  );
  db.prepare("UPDATE users SET points = points + ? WHERE id = ?").run(amount, userId);
}

const bonus = {
  rian: 500,
  budi: 900,
  rizky: 380,
  andi: 300,
  dimas: 260,
  kevin: 240,
  fajar: 180,
  michael: 160,
  yoga: 140,
  siti: 120,
  putri: 100,
  nadia: 60,
  intan: 40,
};

for (const [handle, amount] of Object.entries(bonus)) {
  award(ids[handle], amount, "bonus", "Bonus season lalu", {
    createdAt: stamp(dateOffset(-30), "09:00:00"),
  });
}

const insertSession = db.prepare(
  `INSERT INTO play_sessions (title, date, start_time, end_time, venue, court, capacity, level, notes, status, created_by, created_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);

function createSession(data) {
  return Number(
    insertSession.run(
      data.title,
      data.date,
      data.start,
      data.end,
      data.venue,
      data.court ?? "",
      data.capacity,
      data.level ?? "all",
      data.notes ?? "",
      data.status,
      adminId,
      stamp(dateOffset(data.createdDaysAgo ?? 10), "11:00:00"),
    ).lastInsertRowid,
  );
}

const insertSessionPlayer = db.prepare(
  "INSERT INTO session_players (session_id, user_id, status, joined_at) VALUES (?, ?, ?, ?)",
);

const sessionA = createSession({
  title: "Friday Night Smash",
  date: dateOffset(-14),
  start: "19:00",
  end: "22:00",
  venue: "GOR Angkasa",
  court: "Court 1–2",
  capacity: 12,
  status: "completed",
  notes: "Open play 10 pemain, 2 lapangan. Biaya court dibagi rata.",
  createdDaysAgo: 20,
});
const sessionB = createSession({
  title: "Selasa Malam Open Play",
  date: dateOffset(-7),
  start: "19:30",
  end: "22:00",
  venue: "GOR PBSI Medan",
  court: "Court 3–4",
  capacity: 12,
  status: "completed",
  notes: "Sesi rutin Selasa. Semua level welcome.",
  createdDaysAgo: 14,
});
const sessionC = createSession({
  title: "Sparring Session — Intermediate",
  date: dateOffset(-3),
  start: "20:00",
  end: "22:30",
  venue: "GOR Angkasa",
  court: "Court 1",
  capacity: 8,
  level: "intermediate",
  status: "completed",
  notes: "Sparing intensif untuk persiapan Monthly Smash.",
  createdDaysAgo: 10,
});

const sessionD = createSession({
  title: "Open Play — Rabu Malam",
  date: dateOffset(1),
  start: "19:00",
  end: "22:00",
  venue: "GOR Angkasa",
  court: "Court 1–3",
  capacity: 12,
  status: "open",
  notes: "Sesi santai, semua level. Bawa shuttlecock sendiri kalau punya.",
  createdDaysAgo: 6,
});
const sessionE = createSession({
  title: "Friday Night Smash",
  date: dateOffset(3),
  start: "19:00",
  end: "22:00",
  venue: "GOR Angkasa",
  court: "Court 1–2",
  capacity: 8,
  status: "open",
  notes: "Sesi favorit! Slot cepat penuh, waitlist aktif.",
  createdDaysAgo: 5,
});
const sessionF = createSession({
  title: "Beginner Clinic",
  date: dateOffset(5),
  start: "16:00",
  end: "18:00",
  venue: "GOR PBSI Medan",
  court: "Court 5",
  capacity: 10,
  level: "beginner",
  status: "open",
  notes: "Coaching dasar grip, footwork, dan servis. Gratis untuk anggota baru.",
  createdDaysAgo: 4,
});
const sessionG = createSession({
  title: "Monthly Sparring",
  date: dateOffset(8),
  start: "20:00",
  end: "22:30",
  venue: "Hall Bulutangkis Sutomo",
  court: "Court 2–3",
  capacity: 12,
  level: "advanced",
  status: "open",
  notes: "Sparing intensif untuk persiapan turnamen bulanan.",
  createdDaysAgo: 3,
});

function joinSession(sessionId, handles, status = "joined", daysAgo = 2) {
  for (const handle of handles) {
    insertSessionPlayer.run(sessionId, ids[handle], status, stamp(dateOffset(-daysAgo), "09:00:00"));
  }
}

const sessionAPlayers = ["budi", "rizky", "andi", "dimas", "kevin", "fajar", "michael", "yoga", "siti", "putri"];
joinSession(sessionA, sessionAPlayers, "attended", 20);
joinSession(sessionB, ["budi", "rizky", "kevin", "fajar", "siti", "nadia", "intan", "yoga", "michael", "putri"], "attended", 14);
joinSession(sessionC, ["dimas", "andi", "rizky", "budi", "kevin", "michael"], "attended", 10);

joinSession(sessionD, ["budi", "rizky", "andi", "dimas", "kevin", "fajar", "siti", "putri", "yoga"], "joined", 6);
joinSession(sessionE, ["budi", "rizky", "andi", "kevin", "fajar", "michael", "yoga", "siti"], "joined", 5);
joinSession(sessionE, ["nadia", "intan"], "waitlist", 4);
joinSession(sessionF, ["nadia", "intan", "putri", "siti"], "joined", 4);
joinSession(sessionG, ["dimas", "andi", "rizky", "budi", "kevin"], "joined", 3);

for (const [session, date] of [
  [sessionA, dateOffset(-14)],
  [sessionB, dateOffset(-7)],
  [sessionC, dateOffset(-3)],
]) {
  const players = db.prepare("SELECT user_id FROM session_players WHERE session_id = ?").all(session);
  for (const player of players) {
    award(player.user_id, 10, "attendance", "Hadir sesi main", {
      sessionId: session,
      createdAt: stamp(date, "22:30:00"),
    });
  }
}

const insertMatch = db.prepare(
  `INSERT INTO matches (session_id, tournament_id, format, team1_score, team2_score, winner_team, note, played_at, created_by)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);
const insertMatchPlayer = db.prepare(
  `INSERT INTO match_players (match_id, user_id, team, mmr_before, mmr_after, delta, points_awarded)
   VALUES (?, ?, ?, ?, ?, ?, ?)`,
);
const getMmr = db.prepare("SELECT mmr FROM users WHERE id = ?");

function recordMatch({ date, time = "20:00:00", format, team1, team2, score1, score2, sessionId = null, tournamentId = null, note = "" }) {
  const winnerTeam = score1 > score2 ? 1 : 2;
  const t1 = team1.map((handle) => ({ userId: ids[handle], rating: getMmr.get(ids[handle]).mmr }));
  const t2 = team2.map((handle) => ({ userId: ids[handle], rating: getMmr.get(ids[handle]).mmr }));
  const avg1 = t1.reduce((sum, player) => sum + player.rating, 0) / t1.length;
  const avg2 = t2.reduce((sum, player) => sum + player.rating, 0) / t2.length;
  const k = format === "singles" ? 32 : 24;

  const results = [];
  for (const [team, players, opponentAvg] of [
    [1, t1, avg2],
    [2, t2, avg1],
  ]) {
    const actual = winnerTeam === team ? 1 : 0;
    for (const player of players) {
      const expected = 1 / (1 + 10 ** ((opponentAvg - player.rating) / 400));
      let delta = Math.round(k * (actual - expected));
      if (actual === 1) delta = Math.max(1, delta);
      if (actual === 0) delta = Math.min(-1, delta);
      const after = Math.max(100, player.rating + delta);
      results.push({ userId: player.userId, team, before: player.rating, after, delta: after - player.rating });
    }
  }

  const matchId = Number(
    insertMatch.run(
      sessionId,
      tournamentId,
      format,
      score1,
      score2,
      winnerTeam,
      note,
      stamp(date, time),
      adminId,
    ).lastInsertRowid,
  );

  for (const result of results) {
    db.prepare("UPDATE users SET mmr = ? WHERE id = ?").run(result.after, result.userId);
    const points = result.team === winnerTeam ? 25 : 5;
    insertMatchPlayer.run(matchId, result.userId, result.team, result.before, result.after, result.delta, points);
    award(result.userId, points, result.team === winnerTeam ? "win" : "loss", "Hasil match", {
      matchId,
      sessionId,
      createdAt: stamp(date, "20:05:00"),
    });
  }
}

recordMatch({ date: dateOffset(-14), format: "doubles", team1: ["budi", "rizky"], team2: ["andi", "dimas"], score1: 21, score2: 18, sessionId: sessionA, note: "Rally panjang, Budi klaim net point terakhir." });
recordMatch({ date: dateOffset(-14), format: "doubles", team1: ["kevin", "fajar"], team2: ["michael", "yoga"], score1: 21, score2: 15, sessionId: sessionA });
recordMatch({ date: dateOffset(-14), format: "doubles", team1: ["siti", "putri"], team2: ["yoga", "michael"], score1: 21, score2: 19, sessionId: sessionA });
recordMatch({ date: dateOffset(-14), format: "doubles", team1: ["budi", "andi"], team2: ["rizky", "dimas"], score1: 19, score2: 21, sessionId: sessionA, note: "Comeback dramatis di game terakhir." });

recordMatch({ date: dateOffset(-7), format: "doubles", team1: ["rizky", "kevin"], team2: ["budi", "fajar"], score1: 21, score2: 16, sessionId: sessionB });
recordMatch({ date: dateOffset(-7), format: "doubles", team1: ["siti", "nadia"], team2: ["putri", "intan"], score1: 21, score2: 12, sessionId: sessionB, note: "Siti tampil dominan di depan net." });
recordMatch({ date: dateOffset(-7), format: "doubles", team1: ["budi", "kevin"], team2: ["rizky", "yoga"], score1: 21, score2: 19, sessionId: sessionB });
recordMatch({ date: dateOffset(-7), format: "doubles", team1: ["fajar", "michael"], team2: ["yoga", "nadia"], score1: 21, score2: 14, sessionId: sessionB });

recordMatch({ date: dateOffset(-3), format: "singles", team1: ["dimas"], team2: ["andi"], score1: 21, score2: 18, sessionId: sessionC });
recordMatch({ date: dateOffset(-3), format: "doubles", team1: ["rizky", "budi"], team2: ["kevin", "michael"], score1: 21, score2: 15, sessionId: sessionC });
recordMatch({ date: dateOffset(-3), format: "doubles", team1: ["dimas", "kevin"], team2: ["andi", "michael"], score1: 17, score2: 21, sessionId: sessionC });

const insertTournament = db.prepare(
  `INSERT INTO tournaments (name, description, type, format, start_date, end_date, venue, status, max_participants, entry_points, champion_note, created_by, created_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);

const monthly11 = Number(
  insertTournament.run(
    "Monthly Smash #11",
    "Turnamen doubles bulanan. Format gugur, best of one, poin 21. Hadiah: senar + voucher stringing.",
    "monthly",
    "doubles",
    dateOffset(-12),
    dateOffset(-11),
    "GOR Angkasa",
    "completed",
    8,
    0,
    "Juara 1: Budi & Rizky — final mengalahkan Andi & Dimas 21–17.",
    adminId,
    stamp(dateOffset(-30), "10:00:00"),
  ).lastInsertRowid,
);

const monthly12 = Number(
  insertTournament.run(
    "Monthly Smash #12",
    "Turnamen doubles bulanan edisi Desember. Format gugur, best of one, poin 21. Terbuka untuk semua tier.",
    "monthly",
    "doubles",
    dateOffset(9),
    dateOffset(10),
    "GOR Angkasa",
    "registration",
    16,
    0,
    "",
    adminId,
    stamp(dateOffset(-6), "10:00:00"),
  ).lastInsertRowid,
);

const annual = Number(
  insertTournament.run(
    "Smash Club Championship 2026",
    "Turnamen tahunan paling bergengsi. Format doubles, sistem gugur, best of three di babak final. Hadiah utama: raket premium + jersey juara.",
    "annual",
    "doubles",
    dateOffset(24),
    dateOffset(26),
    "GOR PBSI Medan",
    "registration",
    32,
    0,
    "",
    adminId,
    stamp(dateOffset(-20), "10:00:00"),
  ).lastInsertRowid,
);

const yearEnd = Number(
  insertTournament.run(
    "Year-End Mixed Doubles",
    "Event spesial akhir tahun. Format mixed doubles, pasangan bebas. Dress code: jersey Smash Club.",
    "special",
    "mixed",
    dateOffset(40),
    dateOffset(40),
    "Hall Bulutangkis Sutomo",
    "registration",
    16,
    50,
    "",
    adminId,
    stamp(dateOffset(-2), "10:00:00"),
  ).lastInsertRowid,
);

const insertParticipant = db.prepare(
  "INSERT INTO tournament_participants (tournament_id, user_id, seed, registered_at) VALUES (?, ?, ?, ?)",
);

const tournament11Players = ["budi", "rizky", "andi", "dimas", "kevin", "fajar", "michael", "yoga"];
tournament11Players.forEach((handle, index) => {
  insertParticipant.run(monthly11, ids[handle], index + 1, stamp(dateOffset(-15), "10:00:00"));
});

["budi", "rizky", "siti", "putri", "nadia", "intan"].forEach((handle) => {
  insertParticipant.run(monthly12, ids[handle], null, stamp(dateOffset(-3), "10:00:00"));
});

[
  "budi",
  "rizky",
  "andi",
  "dimas",
  "kevin",
  "fajar",
  "michael",
  "yoga",
  "siti",
  "putri",
].forEach((handle, index) => {
  insertParticipant.run(annual, ids[handle], index + 1, stamp(dateOffset(-8), "10:00:00"));
});

["budi", "siti", "rizky", "putri"].forEach((handle) => {
  insertParticipant.run(yearEnd, ids[handle], null, stamp(dateOffset(-1), "10:00:00"));
  award(ids[handle], -50, "adjustment", "Entry fee: Year-End Mixed Doubles", {
    createdAt: stamp(dateOffset(-1), "10:05:00"),
  });
});

recordMatch({
  date: dateOffset(-12),
  time: "13:00:00",
  format: "doubles",
  team1: ["budi", "rizky"],
  team2: ["yoga", "michael"],
  score1: 21,
  score2: 14,
  tournamentId: monthly11,
  note: "Quarter final",
});
recordMatch({
  date: dateOffset(-12),
  time: "14:00:00",
  format: "doubles",
  team1: ["andi", "dimas"],
  team2: ["kevin", "fajar"],
  score1: 21,
  score2: 19,
  tournamentId: monthly11,
  note: "Semifinal",
});
recordMatch({
  date: dateOffset(-11),
  time: "13:00:00",
  format: "doubles",
  team1: ["kevin", "fajar"],
  team2: ["yoga", "michael"],
  score1: 21,
  score2: 16,
  tournamentId: monthly11,
  note: "Perebutan juara 3",
});
recordMatch({
  date: dateOffset(-11),
  time: "15:00:00",
  format: "doubles",
  team1: ["budi", "rizky"],
  team2: ["andi", "dimas"],
  score1: 21,
  score2: 17,
  tournamentId: monthly11,
  note: "Final — Budi & Rizky juara!",
});

const insertReward = db.prepare(
  `INSERT INTO rewards (name, description, kind, payload, rarity, cost_points, active, created_at)
   VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
);

const rewards = [
  {
    name: "Neon Circuit",
    description: "Frame avatar bergaris neon hijau dengan glow tipis. Cocok untuk yang suka tampil beda.",
    kind: "frame",
    payload: "neon",
    rarity: "common",
    cost: 150,
    created: -24,
  },
  {
    name: "Golden Ace",
    description: "Frame emas untuk pemain yang sudah naik level. Kilauannya bikin avatar langsung standout.",
    kind: "frame",
    payload: "gold",
    rarity: "rare",
    cost: 400,
    created: -22,
  },
  {
    name: "Frost Diamond",
    description: "Frame es biru dengan gradasi dingin. Tenang di luar, mematikan di lapangan.",
    kind: "frame",
    payload: "frost",
    rarity: "rare",
    cost: 350,
    created: -20,
  },
  {
    name: "Shadow Court",
    description: "Frame gelap dengan aksen metalik. Untuk pemain yang tidak banyak bicara tapi banyak menang.",
    kind: "frame",
    payload: "shadow",
    rarity: "epic",
    cost: 600,
    created: -18,
  },
  {
    name: "Inferno Smash",
    description: "Frame api merah-oranye dengan glow hangat. Setiap smash terasa lebih panas.",
    kind: "frame",
    payload: "inferno",
    rarity: "epic",
    cost: 750,
    created: -16,
  },
  {
    name: "Galaxy Legend",
    description: "Frame legendaris dengan gradasi galaxy. Hanya untuk yang serius mengoleksi cosmetic.",
    kind: "frame",
    payload: "galaxy",
    rarity: "legendary",
    cost: 1200,
    created: -14,
  },
  {
    name: "Net Ninja",
    description: "Title untuk spesialis depan net. Cepat, senyap, dan sering bikin lawan salah posisi.",
    kind: "title",
    payload: "Net Ninja",
    rarity: "rare",
    cost: 100,
    created: -13,
  },
  {
    name: "The Wall",
    description: "Title untuk pemain bertahan yang susah ditembus. Lawan boleh smash, bola tetap balik.",
    kind: "title",
    payload: "The Wall",
    rarity: "rare",
    cost: 150,
    created: -12,
  },
  {
    name: "Court Wizard",
    description: "Title untuk yang jago mengatur tempo dan placement. Sihirnya ada di wrist.",
    kind: "title",
    payload: "Court Wizard",
    rarity: "epic",
    cost: 250,
    created: -11,
  },
  {
    name: "Rally Master",
    description: "Title untuk pemain yang betah rally panjang dan tidak gampang mati sendiri.",
    kind: "title",
    payload: "Rally Master",
    rarity: "epic",
    cost: 350,
    created: -10,
  },
  {
    name: "Smash King",
    description: "Title tertinggi untuk raja lapangan. Dipakai oleh yang berani mengambil semua bola.",
    kind: "title",
    payload: "Smash King",
    rarity: "legendary",
    cost: 800,
    created: -9,
  },
  {
    name: "Shuttle Chick",
    description: "Pet anak shuttlecock yang lucu. Ikut menemani avatar ke mana pun kamu main.",
    kind: "pet",
    payload: "🐥",
    rarity: "common",
    cost: 200,
    created: -8,
  },
  {
    name: "Court Cat",
    description: "Kucing lapangan yang santai tapi cepat. Suka duduk di pinggir court sambil mengawasi.",
    kind: "pet",
    payload: "🐱",
    rarity: "rare",
    cost: 350,
    created: -7,
  },
  {
    name: "Feather Fox",
    description: "Rubah bulu halus dengan insting kompetitif. Teman main yang bikin profil makin hidup.",
    kind: "pet",
    payload: "🦊",
    rarity: "epic",
    cost: 600,
    created: -6,
  },
  {
    name: "Smash Dragon",
    description: "Pet legendaris berbentuk naga kecil. Konon muncul saat kamu menang rubber set.",
    kind: "pet",
    payload: "🐉",
    rarity: "legendary",
    cost: 1500,
    created: -5,
  },
];

const rewardIds = new Map();
for (const reward of rewards) {
  const id = Number(
    insertReward.run(
      reward.name,
      reward.description,
      reward.kind,
      reward.payload,
      reward.rarity,
      reward.cost,
      stamp(dateOffset(reward.created), "10:00:00"),
    ).lastInsertRowid,
  );
  rewardIds.set(reward.name, id);
}

function seedPurchase(handle, itemName, daysAgo = -2) {
  const reward = rewards.find((item) => item.name === itemName);
  if (!reward) return;
  const userId = ids[handle];
  const fresh = db.prepare("SELECT points FROM users WHERE id = ?").get(userId);
  if (fresh.points < reward.cost) {
    console.warn(`⚠️  ${handle} tidak cukup poin untuk ${itemName}, dilewati.`);
    return;
  }

  const acquiredAt = stamp(dateOffset(daysAgo), "15:00:00");
  db.prepare(
    `UPDATE user_items SET equipped = 0
     WHERE user_id = ? AND reward_id IN (SELECT id FROM rewards WHERE kind = ?)`,
  ).run(userId, reward.kind);

  db.prepare("INSERT INTO user_items (user_id, reward_id, equipped, acquired_at) VALUES (?, ?, 1, ?)").run(
    userId,
    rewardIds.get(itemName),
    acquiredAt,
  );

  const redemptionId = Number(
    db
      .prepare(
        `INSERT INTO redemptions (user_id, reward_id, cost_points, status, note, created_at, processed_at, processed_by)
         VALUES (?, ?, ?, 'fulfilled', 'Pembelian cosmetics', ?, ?, ?)`,
      )
      .run(
        userId,
        rewardIds.get(itemName),
        reward.cost,
        acquiredAt,
        acquiredAt,
        adminId,
      ).lastInsertRowid,
  );

  award(userId, -reward.cost, "redemption", `Beli: ${reward.name}`, {
    redemptionId,
    createdAt: acquiredAt,
  });
}

seedPurchase("budi", "Neon Circuit", -4);
seedPurchase("budi", "Net Ninja", -4);
seedPurchase("budi", "Shuttle Chick", -3);
seedPurchase("budi", "The Wall", -2);
seedPurchase("rizky", "Golden Ace", -3);
seedPurchase("andi", "Court Wizard", -2);
seedPurchase("rian", "The Wall", -2);
seedPurchase("kevin", "Frost Diamond", -1);
seedPurchase("siti", "Net Ninja", -1);
seedPurchase("yoga", "Net Ninja", -1);

const counts = db
  .prepare(
    `SELECT
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM play_sessions) AS sessions,
      (SELECT COUNT(*) FROM matches) AS matches,
      (SELECT COUNT(*) FROM tournaments) AS tournaments,
      (SELECT COUNT(*) FROM rewards) AS rewards,
      (SELECT COUNT(*) FROM points_ledger) AS ledger`,
  )
  .get();

console.log("✅ Seed selesai:", counts);
console.log("   Admin  : admin@smashclub.id / admin123");
console.log("   Member : budi@smashclub.id / member123");

db.close();
