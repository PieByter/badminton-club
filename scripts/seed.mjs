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
    mmr: 1520,
    color: "emerald",
    caption: "Coach & founder Smash Club. Senang lihat anggota naik tier.",
    since: -180,
  },
  {
    handle: "budi",
    name: "Budi Santoso",
    email: "budi@smashclub.id",
    mmr: 1655,
    color: "lime",
    caption: "Doubles specialist. Jangan kasih bola pendek.",
    since: -160,
  },
  {
    handle: "rizky",
    name: "Rizky Pratama",
    email: "rizky@smashclub.id",
    mmr: 1620,
    color: "amber",
    caption: "Smash keras, netting tipis.",
    since: -155,
  },
  {
    handle: "andi",
    name: "Andi Wijaya",
    email: "andi@smashclub.id",
    mmr: 1558,
    color: "cyan",
    caption: "Main untuk senang-senang, serius kalau sudah match point.",
    since: -150,
  },
  {
    handle: "dimas",
    name: "Dimas Saputra",
    email: "dimas@smashclub.id",
    mmr: 1495,
    color: "violet",
    caption: "Pemain singles yang suka rally panjang.",
    since: -140,
  },
  {
    handle: "kevin",
    name: "Kevin Tan",
    email: "kevin@smashclub.id",
    mmr: 1430,
    color: "sky",
    caption: "Defense dulu, serang belakangan.",
    since: -130,
  },
  {
    handle: "fajar",
    name: "Fajar Nugroho",
    email: "fajar@smashclub.id",
    mmr: 1382,
    color: "rose",
    caption: "Shuttlecock hunter. Selalu bawa stok cadangan.",
    since: -120,
  },
  {
    handle: "michael",
    name: "Michael Sitorus",
    email: "michael@smashclub.id",
    mmr: 1305,
    color: "emerald",
    caption: "Pemain ganda yang andalkan placement.",
    since: -110,
  },
  {
    handle: "yoga",
    name: "Yoga Pratama",
    email: "yoga@smashclub.id",
    mmr: 1268,
    color: "lime",
    caption: "Masih belajar, tapi nggak pernah skip sesi.",
    since: -95,
  },
  {
    handle: "siti",
    name: "Siti Rahma",
    email: "siti@smashclub.id",
    mmr: 1215,
    color: "rose",
    caption: "Front player. Cepat, lincah, banyak ngobrol.",
    since: -80,
  },
  {
    handle: "putri",
    name: "Putri Dewi",
    email: "putri@smashclub.id",
    mmr: 1178,
    color: "violet",
    caption: "Suka mixed doubles dan jajanan setelah main.",
    since: -70,
  },
  {
    handle: "nadia",
    name: "Nadia Siregar",
    email: "nadia@smashclub.id",
    mmr: 1095,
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
   VALUES (?, ?, ?, 'member', 'pending', '', ?, 0, 1200, ?, NULL)`,
);

insertPending.run("Teguh Firmansyah", "teguh@smashclub.id", memberPassword, "sky", stamp(dateOffset(-1), "15:20:00"));
insertPending.run("Clara Wijaya", "clara@smashclub.id", memberPassword, "violet", stamp(dateOffset(-1), "18:45:00"));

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
  "INSERT INTO rewards (name, description, category, cost_points, stock, emoji, active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",
);

const rewards = [
  ["Yonex Astrox 88D Pro", "Raket attack-oriented untuk pemain offensive. 4U, grip G5.", "racket", 2000, 1, "🏸", -25],
  ["Yonex Nanoray 10F", "Raket ringan dan ramah pemula, cocok untuk main santai.", "racket", 900, 2, "🏸", -25],
  ["Yonex BG65 String", "Senar durable favorit semua orang. Include jasa pasang.", "string", 300, 8, "🧵", -24],
  ["Shuttlecock AS-30 (tube)", "Satu tube isi 12 shuttlecock bulu asli.", "shuttlecock", 350, 6, "🪶", -22],
  ["Grip Tourna Tacky", "Grip tacky anti-slip, satu pack isi 3.", "other", 120, 12, "🧤", -20],
  ["Jersey SMASH Club 2026", "Jersey resmi klub, dry-fit, ukuran M–XL.", "apparel", 750, 5, "👕", -18],
  ["Gold Ace Profile Frame", "Frame emas eksklusif untuk avatar profil dan kartu pemain.", "profile", 500, 10, "🖼️", -16],
  ["Handuk Sport Smash", "Handuk microfiber ukuran 40×80 cm.", "other", 200, 4, "🧺", -15],
  ["Voucher Stringing", "Voucher pasang senar gratis di partner stringer klub.", "string", 400, 3, "🎟️", -12],
];

const rewardIds = [];
for (const [name, description, category, cost, stock, emoji, created] of rewards) {
  rewardIds.push(
    Number(
      insertReward.run(name, description, category, cost, stock, emoji, stamp(dateOffset(created), "10:00:00"))
        .lastInsertRowid,
    ),
  );
}

function redeem(handle, rewardIndex, status, daysAgo) {
  const [name, , , cost] = rewards[rewardIndex];
  const rewardId = rewardIds[rewardIndex];
  const userId = ids[handle];
  db.prepare("UPDATE rewards SET stock = stock - 1 WHERE id = ?").run(rewardId);
  const redemptionId = Number(
    db
      .prepare(
        "INSERT INTO redemptions (user_id, reward_id, cost_points, status, created_at, processed_at, processed_by) VALUES (?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        userId,
        rewardId,
        cost,
        status,
        stamp(dateOffset(daysAgo), "14:00:00"),
        status === "pending" ? null : stamp(dateOffset(daysAgo), "16:00:00"),
        status === "pending" ? null : adminId,
      ).lastInsertRowid,
  );
  award(userId, -cost, "redemption", `Redeem: ${name}`, {
    redemptionId,
    createdAt: stamp(dateOffset(daysAgo), "14:00:00"),
  });
}

redeem("budi", 6, "pending", -1);
redeem("siti", 4, "fulfilled", -6);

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
