# Smash Club — Badminton Community System

Sistem komunitas badminton all-in-one: booking sesi main, approval anggota, ranking MMR (Elo), poin & reward, serta turnamen bulanan/tahunan.

Dibangun dengan **Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · SQLite (`node:sqlite`)** — tanpa layanan eksternal, langsung jalan secara lokal.

## Demo

```bash
npm install
npm run db:seed
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@smashclub.id` | `admin123` |
| Member | `budi@smashclub.id` | `member123` |

Semua member demo memakai password `member123`. Ganti password dari halaman Profil sebelum dipakai lebih lanjut.

## Fitur

### Anggota
- **Registrasi email + password** — akun berstatus *pending* sampai di-approve admin.
- **Profil & caption** — edit nama, caption, warna avatar; ganti password.
- **Jadwal main** — lihat sesi terdekat, list pemain yang sudah join, sisa slot, dan waitlist.
- **Join / leave sesi** — otomatis masuk waitlist saat penuh; slot waitlist naik saat ada yang keluar.
- **Ranking & MMR** — leaderboard dengan tier (Rookie → Legend), statistik match, win rate.
- **Poin & rewards** — kumpulkan poin dari kehadiran/match, tukar dengan raket, senar, shuttlecock, jersey, frame profil, dll.
- **Turnamen** — tab bulanan/tahunan/spesial, pendaftaran, klasemen, hasil match.

### Admin
- **Approval anggota** — approve/reject pendaftar, aktifkan kembali akun yang ditolak.
- **Kelola sesi** — buat jadwal, tutup/buka pendaftaran, tandai selesai/batal.
- **Kehadiran** — tandai hadir (+10 poin sekali per sesi), tambah walk-in.
- **Catat match** — singles/doubles, hitung MMR Elo dan poin otomatis, riwayat hasil.
- **Kelola turnamen** — buat turnamen, atur status, tambah/hapus peserta, catat hasil, catatan juara.
- **Rewards & redeem** — CRUD katalog, stok, aktif/nonaktif, approve/fulfill/reject redeem (poin refund otomatis saat ditolak).
- **Kelola anggota** — adjustment poin dengan alasan (tercatat di ledger), lihat MMR/poin/rank.

## Sistem poin & MMR

| Aksi | Poin |
| --- | --- |
| Hadir sesi | +10 |
| Menang match | +25 |
| Kalah match | +5 |
| Bonus / adjustment admin | manual |

MMR memakai **Elo rating** (mulai 1200):
- K-factor 32 untuk singles, 24 untuk doubles.
- Setiap pemain dihitung terhadap rata-rata MMR tim lawan.
- Menang lawan MMR lebih tinggi = kenaikan lebih besar; kalah dari yang lebih lemah = penalti lebih besar.
- Tier: Rookie (<1000), Bronze (1000+), Silver (1150+), Gold (1300+), Platinum (1450+), Diamond (1600+), Legend (1800+).

## Skrip

```bash
npm run dev       # dev server
npm run build     # production build
npm run start     # jalankan hasil build
npm run lint      # eslint
npm run db:seed   # reset & isi database demo
```

Database tersimpan di `data/badminton.db` (di-ignore git). Jalankan `npm run db:seed` kapan saja untuk mengembalikan data demo. Di Windows, hentikan dev server dulu sebelum seed karena file SQLite sedang dipakai.

Saat pertama kali dijalankan, `npm run dev` otomatis melakukan seed jika database belum ada.

## Struktur

```text
src/
  app/
    (auth)/            # login, register
    (main)/            # halaman publik + admin
      admin/           # dashboard, approvals, sessions, tournaments, rewards, redemptions, players
      sessions/        # jadwal & detail + join
      tournaments/     # tab bulanan/tahunan + detail
      leaderboard/     # ranking MMR
      rewards/         # katalog & redeem
      players/[id]/    # profil publik
      profile/         # profil sendiri
  components/
    admin/             # form & nav admin
    auth/              # form login/register
  lib/
    actions/           # server actions (auth, member, admin)
    auth.ts            # scrypt hash + cookie session
    db.ts              # SQLite + schema bootstrap
    mmr.ts             # kalkulasi Elo
    points.ts          # ledger poin
    queries.ts         # query + tipe data
    schema.sql         # skema database
scripts/seed.mjs       # data demo
```

## Catatan untuk produksi

Project ini dioptimalkan untuk demo lokal/VPS karena memakai file SQLite. Untuk deploy serverless (Vercel), pindahkan database ke **Turso/libSQL** atau Postgres (Supabase/Neon) dan sesuaikan `lib/db.ts`.

Sebelum dipakai publik:
1. Hapus akun demo / ganti password admin.
2. Tambahkan rate limiting pada login & register.
3. Tambahkan verifikasi email (opsional) dan audit log admin.
4. Gunakan secret acak untuk session (saat ini token disimpan di DB).
5. Backup database secara rutin.

## Roadmap

- Bracket turnamen otomatis (single/double elimination).
- Notifikasi WhatsApp/email untuk approval & sesi.
- Statistik head-to-head dan grafik MMR per bulan.
- PWA + offline check-in di venue.
- Pembayaran biaya court / entry fee via QRIS.
