import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import Database from "libsql";

const root = process.cwd();
const remoteUrl = process.env.TURSO_DATABASE_URL;
const dataDir = path.join(root, "data");
const dbPath = path.join(dataDir, "badminton.db");

if (!remoteUrl) {
  fs.mkdirSync(dataDir, { recursive: true });
  for (const suffix of ["", "-wal", "-shm"]) {
    fs.rmSync(`${dbPath}${suffix}`, { force: true });
  }
}

const db = remoteUrl
  ? new Database(remoteUrl, { authToken: process.env.TURSO_AUTH_TOKEN })
  : new Database(dbPath);

if (!remoteUrl) db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");
db.exec(fs.readFileSync(path.join(root, "src", "lib", "schema.sql"), "utf8"));

// Seeding selalu mengembalikan database ke kondisi demo yang bersih.
db.exec("PRAGMA foreign_keys = OFF;");
const existingTables = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
  .all();
for (const table of existingTables) {
  db.exec(`DELETE FROM "${table.name}";`);
}
try {
  db.exec("DELETE FROM sqlite_sequence;");
} catch {
  // sqlite_sequence belum ada jika database benar-benar baru.
}
db.exec("PRAGMA foreign_keys = ON;");

if (remoteUrl) {
  console.log("🌐 Seed dijalankan ke database Turso/libSQL remote.");
}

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
    gender: "female",
  },
  {
    handle: "aditya",
    name: "Aditya Nugraha",
    email: "aditya@smashclub.id",
    mmr: 1740,
    color: "amber",
    caption: "Suka permainan cepat dan smash lurus.",
    since: -320,
    gender: "male",
  },
  {
    handle: "bagas",
    name: "Bagas Prakoso",
    email: "bagas@smashclub.id",
    mmr: 1595,
    color: "cyan",
    caption: "Pekerja keras di lapangan, jarang skip latihan.",
    since: -310,
    gender: "male",
  },
  {
    handle: "candra",
    name: "Candra Setiawan",
    email: "candra@smashclub.id",
    mmr: 1490,
    color: "sky",
    caption: "Andalkan netting dan penempatan bola.",
    since: -300,
    gender: "male",
  },
  {
    handle: "daffa",
    name: "Daffa Ramadhan",
    email: "daffa@smashclub.id",
    mmr: 1420,
    color: "violet",
    caption: "Main ganda, suka rotasi cepat.",
    since: -290,
    gender: "male",
  },
  {
    handle: "eko",
    name: "Eko Saputra",
    email: "eko@smashclub.id",
    mmr: 1350,
    color: "emerald",
    caption: "Defender sabar dengan dropshot halus.",
    since: -280,
    gender: "male",
  },
  {
    handle: "farhan",
    name: "Farhan Maulana",
    email: "farhan@smashclub.id",
    mmr: 1280,
    color: "rose",
    caption: "Sedang mengejar konsistensi servis.",
    since: -270,
    gender: "male",
  },
  {
    handle: "gilang",
    name: "Gilang Pratama",
    email: "gilang@smashclub.id",
    mmr: 1210,
    color: "lime",
    caption: "Atletik dan cepat menutup depan.",
    since: -260,
    gender: "male",
  },
  {
    handle: "hendra",
    name: "Hendra Gunawan",
    email: "hendra@smashclub.id",
    mmr: 1160,
    color: "amber",
    caption: "Lebih suka rally panjang daripada smash.",
    since: -250,
    gender: "male",
  },
  {
    handle: "ilham",
    name: "Ilham Akbar",
    email: "ilham@smashclub.id",
    mmr: 1100,
    color: "cyan",
    caption: "Belajar taktik ganda dari senior.",
    since: -240,
    gender: "male",
  },
  {
    handle: "joko",
    name: "Joko Susilo",
    email: "joko@smashclub.id",
    mmr: 1050,
    color: "sky",
    caption: "Rajin datang, fokus footwork.",
    since: -230,
    gender: "male",
  },
  {
    handle: "reza",
    name: "Reza Fahlevi",
    email: "reza@smashclub.id",
    mmr: 1680,
    color: "violet",
    caption: "Pemain serba bisa, nyaman di depan maupun belakang.",
    since: -220,
    gender: "male",
  },
  {
    handle: "taufik",
    name: "Taufik Hidayat",
    email: "taufik@smashclub.id",
    mmr: 1540,
    color: "emerald",
    caption: "Mengandalkan cover court dan smash silang.",
    since: -210,
    gender: "male",
  },
  {
    handle: "ayu",
    name: "Ayu Lestari",
    email: "ayu@smashclub.id",
    mmr: 1460,
    color: "rose",
    caption: "Front court agresif, senang ganda campuran.",
    since: -200,
    gender: "female",
  },
  {
    handle: "bella",
    name: "Bella Anjani",
    email: "bella@smashclub.id",
    mmr: 1380,
    color: "violet",
    caption: "Kontrol netting rapi dan tenang.",
    since: -190,
    gender: "female",
  },
  {
    handle: "citra",
    name: "Citra Maharani",
    email: "citra@smashclub.id",
    mmr: 1290,
    color: "cyan",
    caption: "Suka main ganda putri dan cepat ambil iniciatif.",
    since: -180,
    gender: "female",
  },
  {
    handle: "dewi",
    name: "Dewi Anggraini",
    email: "dewi@smashclub.id",
    mmr: 1215,
    color: "amber",
    caption: "Servis pendek andalan, defence solid.",
    since: -170,
    gender: "female",
  },
  {
    handle: "erika",
    name: "Erika Putri",
    email: "erika@smashclub.id",
    mmr: 1130,
    color: "emerald",
    caption: "Selalu semangat, ingin naik level cepat.",
    since: -160,
    gender: "female",
  },
  {
    handle: "fitri",
    name: "Fitri Handayani",
    email: "fitri@smashclub.id",
    mmr: 1060,
    color: "lime",
    caption: "Belajar placement dan rotasi ganda.",
    since: -150,
    gender: "female",
  },
  {
    handle: "gita",
    name: "Gita Puspita",
    email: "gita@smashclub.id",
    mmr: 990,
    color: "sky",
    caption: "Pemula yang tidak takut mencoba.",
    since: -140,
    gender: "female",
  },
  {
    handle: "hana",
    name: "Hana Safitri",
    email: "hana@smashclub.id",
    mmr: 920,
    color: "rose",
    caption: "Fokus belajar servis dan footwork dasar.",
    since: -130,
    gender: "female",
  },
];

const insertUser = db.prepare(
  `INSERT INTO users (name, email, password_hash, role, status, caption, avatar_color, gender, points, mmr, created_at, approved_at)
   VALUES (?, ?, ?, ?, 'approved', ?, ?, ?, 0, ?, ?, ?)`,
);

const genderByHandle = {
  rian: "male",
  budi: "male",
  rizky: "male",
  andi: "male",
  dimas: "male",
  kevin: "male",
  fajar: "male",
  michael: "male",
  yoga: "male",
  siti: "female",
  putri: "female",
  nadia: "female",
  intan: "female",
};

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
      user.gender ?? genderByHandle[user.handle] ?? "unknown",
      user.mmr,
      createdAt,
      createdAt,
    ).lastInsertRowid,
  );
  ids[user.handle] = id;
}

const insertPending = db.prepare(
  `INSERT INTO users (name, email, password_hash, role, status, caption, avatar_color, gender, points, mmr, created_at, approved_at)
   VALUES (?, ?, ?, 'member', 'pending', '', ?, ?, 0, ?, ?, NULL)`,
);

insertPending.run("Teguh Firmansyah", "teguh@smashclub.id", memberPassword, "sky", "male", 1030, stamp(dateOffset(-1), "15:20:00"));
insertPending.run("Clara Wijaya", "clara@smashclub.id", memberPassword, "violet", "female", 880, stamp(dateOffset(-1), "18:45:00"));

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
  budi: 2400,
  rizky: 500,
  andi: 1800,
  dimas: 1400,
  kevin: 400,
  fajar: 1600,
  michael: 1600,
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

const VENUE_INFO = {
  "GOR Angkasa": {
    address: "Jl. Gatot Subroto No. 12, Medan",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=GOR+Angkasa+Medan",
  },
  "GOR PBSI Medan": {
    address: "Jl. Sutomo No. 18, Medan",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=GOR+PBSI+Medan",
  },
  "Hall Bulutangkis Sutomo": {
    address: "Jl. Sutomo No. 45, Medan",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Hall+Bulutangkis+Sutomo+Medan",
  },
};

const insertSession = db.prepare(
  `INSERT INTO play_sessions (title, date, start_time, end_time, venue, court, address, map_url, capacity, court_count, no_show_fine, level, notes, status, created_by, created_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);

function createSession(data) {
  const venueInfo = VENUE_INFO[data.venue] ?? { address: "", mapUrl: "" };
  return Number(
    insertSession.run(
      data.title,
      data.date,
      data.start,
      data.end,
      data.venue,
      data.court ?? "",
      data.address ?? venueInfo.address,
      data.mapUrl ?? venueInfo.mapUrl,
      data.capacity,
      data.courtCount ?? 2,
      data.noShowFine ?? 25000,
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
  courtCount: 1,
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
  courtCount: 3,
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
  courtCount: 1,
  level: "beginner",
  status: "open",
  noShowFine: 0,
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

const historicalSessions = [];
for (let index = 0; index < 8; index += 1) {
  const days = -(21 + index * 7);
  const date = dateOffset(days);
  const sessionId = createSession({
    title: `Weekly Open Play #${8 - index}`,
    date,
    start: "19:00",
    end: "22:00",
    venue: index % 2 === 0 ? "GOR Angkasa" : "GOR PBSI Medan",
    court: "Court 1–2",
    capacity: 12,
    status: "completed",
    notes: "Sesi rutin mingguan. Arsip kehadiran anggota.",
    createdDaysAgo: 30 + index * 7,
  });
  const corePlayers = ["budi", "rizky", "andi", "kevin", "siti"];
  joinSession(sessionId, corePlayers, "attended", 30 + index * 7);
  if (index < 5) joinSession(sessionId, ["fajar"], "attended", 30 + index * 7);
  if (index < 3) joinSession(sessionId, ["yoga", "putri"], "attended", 30 + index * 7);
  historicalSessions.push({ id: sessionId, date });
}

for (const [session, date] of [
  ...historicalSessions.map((session) => [session.id, session.date]),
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

const insertGuest = db.prepare(
  `INSERT INTO session_guests (session_id, name, note, created_at, created_by)
   VALUES (?, ?, ?, ?, ?)`,
);
insertGuest.run(sessionA, "Teman Budi", "Guest sparring", stamp(dateOffset(-14), "19:10:00"), adminId);
insertGuest.run(sessionA, "Coach Tamu", "Latihan teknik", stamp(dateOffset(-14), "19:15:00"), adminId);

insertSessionPlayer.run(sessionA, ids.nadia, "absent", stamp(dateOffset(-20), "09:00:00"));
const insertFine = db.prepare(
  `INSERT INTO session_fines (session_id, user_id, amount, reason, status, note, created_at, paid_at, created_by)
   VALUES (?, ?, ?, 'No-show', 'unpaid', ?, ?, NULL, ?)`,
);
insertFine.run(
  sessionA,
  ids.nadia,
  25000,
  "Dibuat otomatis saat ditandai tidak hadir",
  stamp(dateOffset(-14), "22:30:00"),
  adminId,
);

const insertCourtAssignment = db.prepare(
  `INSERT INTO session_court_assignments (session_id, court_no, slot, user_id, created_at, created_by)
   VALUES (?, ?, ?, ?, ?, ?)`,
);
for (const [courtIndex, players] of [
  ["budi", "rizky", "andi", "dimas"],
  ["kevin", "fajar", "michael", "yoga"],
].entries()) {
  players.forEach((handle, slotIndex) => {
    insertCourtAssignment.run(
      sessionA,
      courtIndex + 1,
      slotIndex + 1,
      ids[handle],
      stamp(dateOffset(-14), "19:05:00"),
      adminId,
    );
  });
}

const insertRound = db.prepare(
  `INSERT INTO session_rounds (session_id, round_no, label, start_time, end_time, created_at, created_by)
   VALUES (?, ?, ?, ?, ?, ?, ?)`,
);
const insertRoundAssignment = db.prepare(
  `INSERT INTO session_round_assignments (round_id, court_no, slot, user_id)
   VALUES (?, ?, ?, ?)`,
);
const roundOne = Number(
  insertRound.run(
    sessionA,
    1,
    "Babak 1 · pemanasan",
    "19:00",
    "20:00",
    stamp(dateOffset(-14), "18:50:00"),
    adminId,
  ).lastInsertRowid,
);
const roundTwo = Number(
  insertRound.run(
    sessionA,
    2,
    "Babak 2 · gantian",
    "20:00",
    "21:00",
    stamp(dateOffset(-14), "18:50:00"),
    adminId,
  ).lastInsertRowid,
);
for (const [roundId, groups] of [
  [
    roundOne,
    [
      ["budi", "rizky", "andi", "dimas"],
      ["kevin", "fajar", "michael", "yoga"],
    ],
  ],
  [
    roundTwo,
    [
      ["siti", "putri", "budi", "andi"],
      ["rizky", "dimas", "kevin", "fajar"],
    ],
  ],
]) {
  groups.forEach((players, courtIndex) => {
    players.forEach((handle, slotIndex) => {
      insertRoundAssignment.run(roundId, courtIndex + 1, slotIndex + 1, ids[handle]);
    });
  });
}

const insertMatch = db.prepare(
  `INSERT INTO matches (session_id, tournament_id, format, court_no, ranked, sets, team1_score, team2_score, winner_team, note, played_at, created_by)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);
const insertMatchPlayer = db.prepare(
  `INSERT INTO match_players (match_id, user_id, team, mmr_before, mmr_after, delta, points_awarded)
   VALUES (?, ?, ?, ?, ?, ?, ?)`,
);
const getMmr = db.prepare("SELECT mmr FROM users WHERE id = ?");

function recordMatch({
  date,
  time = "20:00:00",
  format,
  team1,
  team2,
  score1,
  score2,
  sessionId = null,
  tournamentId = null,
  courtNo = null,
  ranked = true,
  sets = [],
  note = "",
}) {
  const winnerTeam = score1 > score2 ? 1 : 2;
  const t1 = team1.map((handle) => ({ userId: ids[handle], rating: getMmr.get(ids[handle]).mmr }));
  const t2 = team2.map((handle) => ({ userId: ids[handle], rating: getMmr.get(ids[handle]).mmr }));
  const avg1 = t1.reduce((sum, player) => sum + player.rating, 0) / t1.length;
  const avg2 = t2.reduce((sum, player) => sum + player.rating, 0) / t2.length;
  const k = format === "singles" ? 32 : 24;

  const results = [];
  if (ranked) {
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
  }

  const matchId = Number(
    insertMatch.run(
      sessionId,
      tournamentId,
      format,
      courtNo,
      ranked ? 1 : 0,
      sets.length > 0 ? JSON.stringify(sets) : "",
      score1,
      score2,
      winnerTeam,
      note,
      stamp(date, time),
      adminId,
    ).lastInsertRowid,
  );

  if (ranked) {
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
  } else {
    for (const [team, players] of [
      [1, t1],
      [2, t2],
    ]) {
      for (const player of players) {
        insertMatchPlayer.run(matchId, player.userId, team, player.rating, player.rating, 0, 0);
      }
    }
  }
}

recordMatch({ date: dateOffset(-14), format: "doubles", team1: ["budi", "rizky"], team2: ["andi", "dimas"], score1: 21, score2: 18, sessionId: sessionA, courtNo: 1, note: "Rally panjang, Budi klaim net point terakhir." });
recordMatch({ date: dateOffset(-14), format: "doubles", team1: ["kevin", "fajar"], team2: ["michael", "yoga"], score1: 21, score2: 15, sessionId: sessionA, courtNo: 2 });
recordMatch({ date: dateOffset(-14), format: "doubles", team1: ["siti", "putri"], team2: ["yoga", "michael"], score1: 21, score2: 19, sessionId: sessionA });
recordMatch({ date: dateOffset(-14), format: "doubles", team1: ["budi", "andi"], team2: ["rizky", "dimas"], score1: 19, score2: 21, sessionId: sessionA, note: "Comeback dramatis di game terakhir." });
recordMatch({
  date: dateOffset(-14),
  time: "21:00:00",
  format: "doubles",
  team1: ["siti", "putri"],
  team2: ["kevin", "fajar"],
  score1: 0,
  score2: 0,
  sessionId: sessionA,
  courtNo: 2,
  ranked: false,
  note: "Main santai setelah sesi utama. Skor tidak dicatat, tanpa MMR.",
});

recordMatch({ date: dateOffset(-7), format: "doubles", team1: ["rizky", "kevin"], team2: ["budi", "fajar"], score1: 21, score2: 16, sessionId: sessionB });
recordMatch({ date: dateOffset(-7), format: "doubles", team1: ["siti", "nadia"], team2: ["putri", "intan"], score1: 21, score2: 12, sessionId: sessionB, note: "Siti tampil dominan di depan net." });
recordMatch({ date: dateOffset(-7), format: "doubles", team1: ["budi", "kevin"], team2: ["rizky", "yoga"], score1: 21, score2: 19, sessionId: sessionB });
recordMatch({ date: dateOffset(-7), format: "doubles", team1: ["fajar", "michael"], team2: ["yoga", "nadia"], score1: 21, score2: 14, sessionId: sessionB });

recordMatch({ date: dateOffset(-3), format: "singles", team1: ["dimas"], team2: ["andi"], score1: 21, score2: 18, sessionId: sessionC });
recordMatch({ date: dateOffset(-3), format: "doubles", team1: ["rizky", "budi"], team2: ["kevin", "michael"], score1: 21, score2: 15, sessionId: sessionC });
recordMatch({ date: dateOffset(-3), format: "doubles", team1: ["dimas", "kevin"], team2: ["andi", "michael"], score1: 17, score2: 21, sessionId: sessionC });

const liga5Slots = [
  { label: "Ganda Putra A", type: "md", level: "A" },
  { label: "Ganda Putra B", type: "md", level: "B" },
  { label: "Ganda Putra C", type: "md", level: "C" },
  { label: "Ganda Campuran", type: "xd", level: "Open" },
  { label: "Ganda Putri", type: "wd", level: "Open" },
];
const liga5Format = JSON.stringify(liga5Slots);

const insertTemplate = db.prepare(
  `INSERT INTO tournament_templates (name, description, format, team_size, team_format, best_of, points_to_win, max_participants, created_by, created_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);

const templateIds = new Map();
for (const template of [
  {
    name: "Liga Beregu 5 Match",
    description: "3 ganda putra (level A/B/C), 1 ganda campuran, 1 ganda putri. 10 pemain per tim, best of 5.",
    format: "team",
    teamSize: 10,
    teamFormat: liga5Format,
    bestOf: 5,
    points: 21,
    max: 8,
  },
  {
    name: "Team Battle 3v3",
    description: "Tiga pemain per tim, best of 3, 21 poin. Daftar tim dikelola admin.",
    format: "team",
    teamSize: 3,
    teamFormat: "[]",
    bestOf: 3,
    points: 21,
    max: 16,
  },
  {
    name: "Monthly Doubles",
    description: "Doubles bulanan, best of 1, 21 poin. Format cepat untuk turnamen rutin.",
    format: "doubles",
    teamSize: 2,
    teamFormat: "[]",
    bestOf: 1,
    points: 21,
    max: 16,
  },
  {
    name: "Championship Doubles",
    description: "Doubles best of 3, 21 poin. Format turnamen tahunan.",
    format: "doubles",
    teamSize: 2,
    teamFormat: "[]",
    bestOf: 3,
    points: 21,
    max: 32,
  },
]) {
  const id = Number(
    insertTemplate.run(
      template.name,
      template.description,
      template.format,
      template.teamSize,
      template.teamFormat,
      template.bestOf,
      template.points,
      template.max,
      adminId,
      stamp(dateOffset(-60), "10:00:00"),
    ).lastInsertRowid,
  );
  templateIds.set(template.name, id);
}

const insertTournament = db.prepare(
  `INSERT INTO tournaments (name, description, type, template_id, format, team_size, team_format, best_of, points_to_win, start_date, end_date, venue, status, max_participants, entry_points, champion_note, created_by, created_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);

const monthly11 = Number(
  insertTournament.run(
    "Monthly Smash #11",
    "Turnamen doubles bulanan. Format gugur, best of one, poin 21. Hadiah: senar + voucher stringing.",
    "monthly",
    templateIds.get("Monthly Doubles"),
    "doubles",
    2,
    "[]",
    1,
    21,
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
    templateIds.get("Monthly Doubles"),
    "doubles",
    2,
    "[]",
    1,
    21,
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
    templateIds.get("Championship Doubles"),
    "doubles",
    2,
    "[]",
    3,
    21,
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
    null,
    "mixed",
    2,
    "[]",
    1,
    21,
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

const teamBattle = Number(
  insertTournament.run(
    "Team Battle 2026",
    "Liga beregu 5 match: 3 ganda putra (level A/B/C), 1 ganda campuran, dan 1 ganda putri. 10 pemain per tim. Tim dibagi otomatis dengan balancing MMR.",
    "special",
    templateIds.get("Liga Beregu 5 Match"),
    "team",
    10,
    liga5Format,
    5,
    21,
    dateOffset(-1),
    dateOffset(2),
    "GOR Angkasa",
    "ongoing",
    6,
    0,
    "",
    adminId,
    stamp(dateOffset(-10), "10:00:00"),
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

const insertTeam = db.prepare(
  "INSERT INTO tournament_teams (tournament_id, name, seed, created_at) VALUES (?, ?, ?, ?)",
);
const insertTeamMember = db.prepare(
  "INSERT INTO tournament_team_members (team_id, user_id, joined_at) VALUES (?, ?, ?)",
);

const teamIds = new Map();
const maleHandles = userRows
  .filter((user) => (user.gender ?? genderByHandle[user.handle]) === "male")
  .map((user) => user.handle);
const femaleHandles = userRows
  .filter((user) => (user.gender ?? genderByHandle[user.handle]) === "female")
  .map((user) => user.handle);
const byMmrDesc = (a, b) => getMmr.get(ids[b]).mmr - getMmr.get(ids[a]).mmr;
const malePool = [...maleHandles].sort(byMmrDesc);
const femalePool = [...femaleHandles].sort(byMmrDesc);
const teamNames = ["Smash Alpha", "Smash Bravo", "Smash Charlie"];
const rosters = teamNames.map(() => ({ male: [], female: [] }));

function snakeDistribute(pool, quota, buckets) {
  let cursor = 0;
  for (let round = 0; round < quota; round += 1) {
    const order = Array.from({ length: teamNames.length }, (_, index) => index);
    if (round % 2 === 1) order.reverse();
    for (const teamIndex of order) {
      buckets[teamIndex].push(pool[cursor]);
      cursor += 1;
    }
  }
}

snakeDistribute(malePool, 7, rosters.map((roster) => roster.male));
snakeDistribute(femalePool, 3, rosters.map((roster) => roster.female));

teamNames.forEach((teamName, index) => {
  const teamId = Number(
    insertTeam.run(teamBattle, teamName, index + 1, stamp(dateOffset(-8), "10:00:00")).lastInsertRowid,
  );
  teamIds.set(teamName, teamId);
  for (const handle of [...rosters[index].male, ...rosters[index].female]) {
    insertTeamMember.run(teamId, ids[handle], stamp(dateOffset(-8), "10:05:00"));
  }
});

const insertTeamMatch = db.prepare(
  `INSERT INTO tournament_team_matches (tournament_id, team1_id, team2_id, score1, score2, winner_team_id, note, played_at, created_by)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);

function recordTeamMatch(team1, team2, score1, score2, note, daysAgo, time) {
  const winnerTeamId = score1 > score2 ? teamIds.get(team1) : teamIds.get(team2);
  insertTeamMatch.run(
    teamBattle,
    teamIds.get(team1),
    teamIds.get(team2),
    score1,
    score2,
    winnerTeamId,
    note,
    stamp(dateOffset(daysAgo), time),
    adminId,
  );
}

recordTeamMatch("Smash Alpha", "Smash Bravo", 3, 2, "Pertandingan pembuka yang ketat, ditentukan partai terakhir.", -1, "13:00:00");
recordTeamMatch("Smash Bravo", "Smash Charlie", 2, 3, "Charlie comeback di ganda campuran dan ganda putri.", -1, "15:00:00");
recordTeamMatch("Smash Alpha", "Smash Charlie", 1, 3, "Charlie tampil solid dan mengunci puncak klasemen.", 0, "11:00:00");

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
    name: "Mouse",
    description: "4 varian mouse: brown mouse, field mouse, dark mouse, dan night mouse.",
    kind: "pet",
    payload: "mouse",
    rarity: "legendary",
    cost: 1200,
    created: -20,
  },
  {
    name: "Bird",
    description: "Paket burung: pigeon, flying pigeon, city pigeon, seagull, flying seagull, parrot, cockatoo, owl, duck, sleeping duck, dan rooster. Satu pembelian untuk semua varian.",
    kind: "pet",
    payload: "bird",
    rarity: "legendary",
    cost: 1500,
    created: -19,
  },
  {
    name: "Eagle",
    description: "Eagle solo dengan wingspan lebar. Burung pemangsa untuk kolektor serius.",
    kind: "pet",
    payload: "eagle",
    rarity: "uncommon",
    cost: 300,
    created: -18,
  },
  {
    name: "Cat",
    description: "Semua varian kucing: orange, calico, siamese, round calico, dan sleeping cat.",
    kind: "pet",
    payload: "cat",
    rarity: "legendary",
    cost: 1300,
    created: -17,
  },
  {
    name: "Dodo",
    description: "Dodo langka yang comeback dari kepunahan. Santai, bulat, dan susah dilupakan.",
    kind: "pet",
    payload: "dodo",
    rarity: "rare",
    cost: 450,
    created: -16,
  },
  {
    name: "Sheep",
    description: "Cloud sheep, tan sheep, dan fluffy sheep. Tiga varian bulu untuk dipilih.",
    kind: "pet",
    payload: "sheep",
    rarity: "epic",
    cost: 700,
    created: -15,
  },
  {
    name: "Dog",
    description: "6 varian anjing: husky, malamute, shiba, akita, samoyed, dan black lab.",
    kind: "pet",
    payload: "dog",
    rarity: "legendary",
    cost: 1400,
    created: -14,
  },
  {
    name: "Corgi",
    description: "Corgi solo: kaki pendek, semangat tinggi. Item epic terpisah dari paket Dog.",
    kind: "pet",
    payload: "corgi",
    rarity: "epic",
    cost: 700,
    created: -13,
  },
  {
    name: "Snake",
    description: "9 varian ular: green python, emerald snake, lime snake, orange python, red cobra, crimson cobra, blue cobra, white cobra, dan coiled snake.",
    kind: "pet",
    payload: "snake",
    rarity: "legendary",
    cost: 1500,
    created: -12,
  },
  {
    name: "Monkey",
    description: "Semua varian monyet: monkey, gorilla, dan chimpanzee.",
    kind: "pet",
    payload: "monkey",
    rarity: "epic",
    cost: 800,
    created: -11,
  },
  {
    name: "Moose",
    description: "Moose solo dengan tanduk besar. Item uncommon untuk kolektor wildlife.",
    kind: "pet",
    payload: "moose",
    rarity: "uncommon",
    cost: 250,
    created: -10,
  },
  {
    name: "Aquatic",
    description: "Koi, clownfish, whale, crab, frog, dan alligator. Satu paket untuk semua yang hidup di air.",
    kind: "pet",
    payload: "aquatic",
    rarity: "legendary",
    cost: 1300,
    created: -9,
  },
  {
    name: "Critters",
    description: "Raccoon, squirrel, tiger cub, bee, bumblebee, ox, buffalo, dan alpaca. Paket critters lengkap.",
    kind: "pet",
    payload: "critters",
    rarity: "legendary",
    cost: 1400,
    created: -8,
  },
  {
    name: "Capybara",
    description: "Capybara paling santai di klub, dengan varian brown dan albino.",
    kind: "pet",
    payload: "capybara",
    rarity: "epic",
    cost: 700,
    created: -7,
  },
  {
    name: "Bear",
    description: "3 varian bear: brown bear, cinnamon bear, dan black bear.",
    kind: "pet",
    payload: "bear",
    rarity: "epic",
    cost: 800,
    created: -6,
  },
  {
    name: "Penguin",
    description: "Penguin solo: tidak bisa terbang, tapi footwork-nya rapi di court. Item uncommon.",
    kind: "pet",
    payload: "penguin",
    rarity: "uncommon",
    cost: 250,
    created: -5,
  },
  {
    name: "Mammoth",
    description: "Mammoth dari zaman es. Besar, berbulu, dan tidak mau kalah di net. Item uncommon.",
    kind: "pet",
    payload: "mammoth",
    rarity: "uncommon",
    cost: 300,
    created: -4,
  },
  {
    name: "Grass Shadow",
    description: "Banner rumput bergoyang dengan firefly hijau. Upload fotomu, lalu biarkan rumput memberi kesan lapangan senja.",
    kind: "background",
    payload: "grass",
    rarity: "common",
    cost: 300,
    created: -4,
  },
  {
    name: "Aurora Drift",
    description: "Cahaya aurora hijau-biru-ungu yang bergerak pelan di belakang fotomu. Cocok untuk profil yang tenang tapi hidup.",
    kind: "background",
    payload: "aurora",
    rarity: "rare",
    cost: 400,
    created: -4,
  },
  {
    name: "Sakura Breeze",
    description: "Kelopak sakura jatuh perlahan di atas banner. Manis, lembut, dan bikin profil terasa musim semi.",
    kind: "background",
    payload: "sakura",
    rarity: "rare",
    cost: 420,
    created: -3,
  },
  {
    name: "Star Dust",
    description: "Debu bintang berkelip di seluruh banner. Untuk pemain yang ingin profilnya terlihat seperti galaksi kecil.",
    kind: "background",
    payload: "sparkle",
    rarity: "epic",
    cost: 550,
    created: -3,
  },
  {
    name: "Retro Grid",
    description: "Grid neon perspektif ala arcade 80-an. Banner paling berani untuk yang suka tampil beda.",
    kind: "background",
    payload: "grid",
    rarity: "epic",
    cost: 600,
    created: -2,
  },
  {
    name: "Black Hole 2D",
    description: "Lubang hitam 2D dengan disk akresi berputar dan debu kosmik. Banner paling dramatis di toko.",
    kind: "background",
    payload: "blackhole",
    rarity: "legendary",
    cost: 900,
    created: -2,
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
seedPurchase("budi", "Bird", -3);
seedPurchase("budi", "Grass Shadow", -3);
seedPurchase("budi", "The Wall", -2);
seedPurchase("rizky", "Golden Ace", -3);
seedPurchase("andi", "Court Wizard", -2);
seedPurchase("andi", "Bird", -1);
seedPurchase("rian", "The Wall", -2);
seedPurchase("kevin", "Frost Diamond", -1);
seedPurchase("dimas", "Cat", -2);
seedPurchase("fajar", "Bird", -1);
seedPurchase("michael", "Bird", -1);
seedPurchase("siti", "Net Ninja", -1);
seedPurchase("yoga", "Net Ninja", -1);

/* ---------------------------- memberships ------------------------------- */

const insertPlan = db.prepare(
  `INSERT INTO membership_plans (name, badge, price, duration_days, benefits, emoji, sort_order, created_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
);

const membershipPlans = [
  {
    name: "Basic",
    badge: "BASIC",
    price: 0,
    duration: 3650,
    emoji: "🎖️",
    benefits: ["Akses jadwal main", "Ranking MMR & level", "Cosmetic shop", "Komunitas & turnamen"],
    sort: 1,
  },
  {
    name: "Club",
    badge: "CLUB",
    price: 150000,
    duration: 90,
    emoji: "🏅",
    benefits: ["Semua benefit Basic", "Prioritas slot 24 jam", "Diskon 10% turnamen", "1x free stringing"],
    sort: 2,
  },
  {
    name: "Pro",
    badge: "PRO",
    price: 450000,
    duration: 180,
    emoji: "👑",
    benefits: ["Semua benefit Club", "Free shuttlecock 1 tube/bulan", "Coaching bulanan", "Jersey klub"],
    sort: 3,
  },
];

const planIds = new Map();
for (const plan of membershipPlans) {
  const id = Number(
    insertPlan.run(
      plan.name,
      plan.badge,
      plan.price,
      plan.duration,
      plan.benefits.join("\n"),
      plan.emoji,
      plan.sort,
      stamp(dateOffset(-120), "09:00:00"),
    ).lastInsertRowid,
  );
  planIds.set(plan.name, id);
}

const insertPayment = db.prepare(
  `INSERT INTO payments (invoice_no, user_id, type, reference_id, amount, method, status, note, admin_note, created_at, paid_at, verified_by)
   VALUES (?, ?, 'membership', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);

const insertMembership = db.prepare(
  `INSERT INTO memberships (user_id, plan_id, payment_id, status, starts_at, ends_at, created_at, updated_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
);

const rianPayment = Number(
  insertPayment.run(
    "INV-2026-1001",
    ids.rian,
    planIds.get("Pro"),
    450000,
    "transfer",
    "paid",
    "Perpanjangan membership owner",
    "",
    stamp(dateOffset(-60), "10:00:00"),
    stamp(dateOffset(-60), "11:00:00"),
    adminId,
  ).lastInsertRowid,
);
insertMembership.run(
  ids.rian,
  planIds.get("Pro"),
  rianPayment,
  "active",
  stamp(dateOffset(-60), "11:00:00"),
  stamp(dateOffset(120), "23:59:59"),
  stamp(dateOffset(-60), "11:00:00"),
  stamp(dateOffset(-60), "11:00:00"),
);

const budiPayment = Number(
  insertPayment.run(
    "INV-2026-1002",
    ids.budi,
    planIds.get("Club"),
    150000,
    "transfer",
    "paid",
    "Transfer BCA a.n. Budi Santoso",
    "",
    stamp(dateOffset(-20), "13:00:00"),
    stamp(dateOffset(-20), "14:00:00"),
    adminId,
  ).lastInsertRowid,
);
insertMembership.run(
  ids.budi,
  planIds.get("Club"),
  budiPayment,
  "active",
  stamp(dateOffset(-20), "14:00:00"),
  stamp(dateOffset(70), "23:59:59"),
  stamp(dateOffset(-20), "14:00:00"),
  stamp(dateOffset(-20), "14:00:00"),
);

for (const user of userRows) {
  if (user.handle === "budi" || user.handle === "rian") continue;
  insertMembership.run(
    ids[user.handle],
    planIds.get("Basic"),
    null,
    "active",
    stamp(dateOffset(-30), "09:00:00"),
    stamp(dateOffset(3620), "23:59:59"),
    stamp(dateOffset(-30), "09:00:00"),
    stamp(dateOffset(-30), "09:00:00"),
  );
}

const putriPayment = Number(
  insertPayment.run(
    "INV-2026-1003",
    ids.putri,
    planIds.get("Pro"),
    450000,
    "transfer",
    "pending",
    "Transfer BCA 12 Des, ref 778812",
    "",
    stamp(dateOffset(-1), "16:00:00"),
    null,
    null,
  ).lastInsertRowid,
);
insertMembership.run(
  ids.putri,
  planIds.get("Pro"),
  putriPayment,
  "pending",
  null,
  null,
  stamp(dateOffset(-1), "16:00:00"),
  stamp(dateOffset(-1), "16:00:00"),
);

/* -------------------------- session expenses ---------------------------- */

const insertExpense = db.prepare(
  `INSERT INTO session_expenses (session_id, kind, description, quantity, unit, unit_cost, total_cost, paid_by, note, created_at, created_by)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);

insertExpense.run(
  sessionA,
  "court",
  "Sewa lapangan 2 court (3 jam)",
  6,
  "jam",
  120000,
  720000,
  null,
  "Dibagi rata semua pemain hadir",
  stamp(dateOffset(-14), "22:30:00"),
  adminId,
);
insertExpense.run(
  sessionA,
  "shuttlecock",
  "Yonex AS-30",
  6,
  "pcs",
  35000,
  210000,
  null,
  "Bola baru, sisa 0",
  stamp(dateOffset(-14), "22:35:00"),
  adminId,
);
insertExpense.run(
  sessionB,
  "shuttlecock",
  "Yonex AS-05",
  5,
  "pcs",
  28000,
  140000,
  ids.budi,
  "Budi beli dulu, dibagi rata",
  stamp(dateOffset(-7), "22:30:00"),
  adminId,
);
insertExpense.run(
  sessionC,
  "shuttlecock",
  "Yonex AS-30",
  4,
  "pcs",
  35000,
  140000,
  ids.kevin,
  "Sparing intensif",
  stamp(dateOffset(-3), "22:45:00"),
  adminId,
);

/* ------------------------------- rackets -------------------------------- */

const insertRacket = db.prepare(
  `INSERT INTO rackets (brand, model, category, balance, flex, weight, max_tension, price_min, price_max, level, summary, recommended_style, emoji, sort_order)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);

const rackets = [
  {
    brand: "Yonex",
    model: "Astrox 88D Pro",
    category: "power",
    balance: "head-heavy",
    flex: "stiff",
    weight: "4U",
    tension: 28,
    priceMin: 2400000,
    priceMax: 2800000,
    level: "advanced",
    summary: "Raket attack andalan untuk smash dari belakang. Butuh teknik dan otot yang siap.",
    style: "Doubles belakang / singles offensive",
    emoji: "🔥",
  },
  {
    brand: "Yonex",
    model: "Arcsaber 11 Pro",
    category: "control",
    balance: "even-balance",
    flex: "stiff",
    weight: "4U",
    tension: 28,
    priceMin: 2300000,
    priceMax: 2700000,
    level: "advanced",
    summary: "Kontrol presisi dan akurasi placement. Cocok untuk pemain all-round yang sabar.",
    style: "All-round / doubles kontrol",
    emoji: "🎯",
  },
  {
    brand: "Yonex",
    model: "Nanoflare 800",
    category: "speed",
    balance: "head-light",
    flex: "stiff",
    weight: "4U",
    tension: 28,
    priceMin: 2000000,
    priceMax: 2500000,
    level: "advanced",
    summary: "Sangat cepat untuk drive dan net play. Manuver di depan net terasa ringan.",
    style: "Doubles front court / fast rally",
    emoji: "⚡",
  },
  {
    brand: "Victor",
    model: "Thruster Ryuga II",
    category: "power",
    balance: "head-heavy",
    flex: "medium",
    weight: "3U",
    tension: 29,
    priceMin: 1800000,
    priceMax: 2200000,
    level: "advanced",
    summary: "Power besar dengan feedback solid. Populer untuk pemain offensive.",
    style: "Singles offensive / doubles power",
    emoji: "💥",
  },
  {
    brand: "Victor",
    model: "DriveX 09",
    category: "all-round",
    balance: "even-balance",
    flex: "flexible",
    weight: "4U",
    tension: 26,
    priceMin: 650000,
    priceMax: 900000,
    level: "beginner",
    summary: "Raket all-round ramah pemula. Mudah diayun dan cukup toleran.",
    style: "Belajar / main santai",
    emoji: "🌱",
  },
  {
    brand: "Yonex",
    model: "Astrox Lite 27i",
    category: "power",
    balance: "head-heavy",
    flex: "flexible",
    weight: "4U",
    tension: 26,
    priceMin: 500000,
    priceMax: 750000,
    level: "beginner",
    summary: "Head-heavy ringan yang membantu menghasilkan power tanpa teknik tinggi.",
    style: "Pemula yang ingin smash",
    emoji: "🏸",
  },
  {
    brand: "Li-Ning",
    model: "Windstorm 72",
    category: "speed",
    balance: "head-light",
    flex: "flexible",
    weight: "4U",
    tension: 26,
    priceMin: 700000,
    priceMax: 950000,
    level: "intermediate",
    summary: "Ringan dan cepat, cocok untuk pemain ganda yang banyak bergerak.",
    style: "Doubles cepat / defend-counter",
    emoji: "🌪️",
  },
  {
    brand: "Apacs",
    model: "Blend Duo 88",
    category: "all-round",
    balance: "even-balance",
    flex: "medium",
    weight: "3U",
    tension: 27,
    priceMin: 550000,
    priceMax: 800000,
    level: "intermediate",
    summary: "Raket all-round dengan harga bersahabat. Enak untuk latihan dan sparing.",
    style: "Latihan / all-round doubles",
    emoji: "🧩",
  },
];

rackets.forEach((racket, index) => {
  insertRacket.run(
    racket.brand,
    racket.model,
    racket.category,
    racket.balance,
    racket.flex,
    racket.weight,
    racket.tension,
    racket.priceMin,
    racket.priceMax,
    racket.level,
    racket.summary,
    racket.style,
    racket.emoji,
    index + 1,
  );
});

/* ------------------------------- articles ------------------------------- */

const insertArticle = db.prepare(
  `INSERT INTO articles (title, slug, excerpt, content, category, author, cover_emoji, featured, published_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);

const articles = [
  {
    title: "Cara Memilih Raket Badminton Sesuai Level",
    slug: "cara-memilih-raket",
    excerpt: "Bukan yang termahal, tapi yang paling cocok dengan level, gaya main, dan kenyamanan tanganmu.",
    category: "gear",
    author: "Coach Rian",
    emoji: "🏸",
    featured: 1,
    daysAgo: -1,
    content: `Memilih raket bukan soal harga termahal, tapi soal cocok atau tidak dengan cara mainmu. Raket yang salah bisa membuat ayunan berat, bola susah keluar, atau tangan cepat lelah.

## 1. Sesuaikan dengan level
- Pemula: pilih raket ringan (4U/5U), flex, dan grip nyaman. Fokus ke kontrol dan kemudahan mengayun.
- Menengah: raket even balance atau head-light dengan flex medium cocok untuk all-round.
- Advanced: raket head-heavy/stiff bisa memberi power ekstra kalau teknik dan otot sudah siap.

## 2. Kenali balance raket
- Head-heavy: power lebih besar, cocok untuk smash dan serangan dari belakang.
- Even-balance: seimbang antara serangan dan pertahanan.
- Head-light: ringan dan cepat, cocok untuk drive, net play, dan pemain ganda.

## 3. Jangan lupa tension
Pemula sebaiknya mulai di 22–25 lbs. Tension tinggi bukan otomatis lebih bagus; kalau ayunan belum kuat, bola malah susah keluar.

## 4. Tes sebelum beli
Kalau bisa, coba raket 15–30 menit. Rasakan grip, berat, dan kenyamanan saat servis, lob, dan smash. Kalau ragu, pilih yang paling nyaman dipakai main 2 jam.`,
  },
  {
    title: "Teknik Dasar: Grip, Footwork, dan Servis",
    slug: "teknik-dasar-badminton",
    excerpt: "Tiga fondasi yang harus rutin dilatih sebelum bicara smash atau strategi turnamen.",
    category: "tips",
    author: "Coach Rian",
    emoji: "🧠",
    featured: 0,
    daysAgo: -3,
    content: `## Grip
Gunakan forehand grip untuk sebagian besar pukulan dan backhand grip saat bola di sisi kiri. Jangan menggenggam terlalu keras; rileks di awal ayunan.

## Footwork
- Lakukan split step sebelum lawan memukul.
- Bergerak dengan langkah kecil, bukan lari besar.
- Selalu kembali ke posisi tengah setelah memukul.

## Servis
Servis pendek untuk doubles, servis tinggi untuk singles. Latih 50 servis setiap sesi; konsistensi lebih penting daripada kecepatan.

## Latihan rutin
- 10 menit shadow footwork.
- 20 servis pendek dan 20 servis tinggi.
- 10 menit rally netting.`,
  },
  {
    title: "Rotasi Doubles: Siapa Ambil Bola Depan?",
    slug: "rotasi-doubles",
    excerpt: "Kesalahan paling umum di doubles bukan pukulan, tapi posisi dan komunikasi.",
    category: "tips",
    author: "Coach Rian",
    emoji: "🤝",
    featured: 0,
    daysAgo: -5,
    content: `## Kenapa rotasi penting
Di doubles, posisi menentukan siapa yang ambil bola depan dan siapa yang cover belakang. Rotasi yang salah bikin dua pemain mengejar bola yang sama.

## Aturan sederhana
- Pemain yang memukul dari belakang pindah ke depan setelah bola kembali.
- Pasangan bergeser ke belakang untuk cover.
- Saat bertahan, main sejajar; saat menyerang, main vertikal (depan-belakang).

## Komunikasi
Sebut "mine" atau "yours" dengan keras. Tentukan area tanggung jawab sebelum match, terutama bola di tengah.`,
  },
  {
    title: "Jenis-Jenis Raket: Head Heavy, Head Light, Even Balance",
    slug: "jenis-raket",
    excerpt: "Kenali karakter tiap jenis raket sebelum memilih senjata utama.",
    category: "gear",
    author: "Admin Smash Club",
    emoji: "📚",
    featured: 0,
    daysAgo: -7,
    content: `## Head-heavy
Berat di kepala raket. Cocok untuk smash dan lob, tapi lebih lambat bermanuver.

## Head-light
Berat di handle. Cepat untuk net, drive, dan rotasi doubles.

## Even-balance
Seimbang. Pilihan aman untuk pemain all-round.

## Shaft flex
- Flexible: mudah menghasilkan power, cocok pemula.
- Medium: all-round.
- Stiff: power harus datang dari teknik, cocok advanced.

Kesimpulan: pilih berdasarkan gaya main, bukan tren.`,
  },
  {
    title: "Smash Club Championship 2026 Resmi Dibuka",
    slug: "championship-2026-dibuka",
    excerpt: "Turnamen tahunan dengan kuota 32 peserta dan hadiah utama raket premium.",
    category: "news",
    author: "Admin Smash Club",
    emoji: "🏆",
    featured: 1,
    daysAgo: -2,
    content: `Turnamen tahunan Smash Club Championship 2026 resmi dibuka untuk pendaftaran.

## Detail
- Format: doubles
- Venue: GOR PBSI Medan
- Tanggal: 29–31 Desember 2026
- Kuota: 32 peserta

## Hadiah
- Juara 1: raket premium + jersey juara.
- Juara 2: senar + voucher stringing.
- Juara 3: shuttlecock + merchandise.

Daftar lewat menu Turnamen. Slot terbatas, pastikan membership aktif dan MMR sudah ter-update.`,
  },
];

for (const article of articles) {
  insertArticle.run(
    article.title,
    article.slug,
    article.excerpt,
    article.content,
    article.category,
    article.author,
    article.emoji,
    article.featured,
    stamp(dateOffset(article.daysAgo), "09:00:00"),
  );
}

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
