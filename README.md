# Smash Club — Badminton Community System

Sistem komunitas badminton all-in-one: booking sesi main, approval anggota, ranking MMR (Elo), poin & kosmetik digital, turnamen, membership & pembayaran, katalog raket/news, achievement + session streak, dan pencatatan biaya/shuttlecock.

Dibangun dengan **Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · libSQL/SQLite** — tanpa layanan eksternal untuk mode lokal, dan siap deploy ke **Vercel + Turso**.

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

## Deploy ke Vercel

SQLite lokal tidak persisten di Vercel. Template ini sudah mendukung **Turso (libSQL remote)** dengan API sinkron, jadi kode aplikasi tidak perlu diubah.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FPieByter%2Fbadminton-club&env=TURSO_DATABASE_URL,TURSO_AUTH_TOKEN&envDescription=Isi%20URL%20database%20Turso%20dan%20auth%20token-nya&project-name=badminton-club&repository-name=badminton-club)

### 1. Buat database Turso

```bash
turso auth login
turso db create badminton-club
turso db show badminton-club --url
turso db tokens create badminton-club
```

### 2. Isi environment lokal

```bash
cp .env.example .env.local
```

```env
TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...
```

### 3. Seed database remote

```bash
npm run db:seed
```

Perintah ini otomatis memakai Turso jika `TURSO_DATABASE_URL` terisi. Tanpa env tersebut, seed tetap memakai SQLite lokal di `data/badminton.db`.

### 4. Deploy

Klik tombol **Deploy with Vercel** di atas, atau:

```bash
npx vercel
```

Isi `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` di Vercel Project Settings → Environment Variables. `vercel.json` sudah mengatur region `sin1` (Singapore).

> Catatan: schema database dibuat otomatis saat aplikasi start. Seed hanya perlu dijalankan sekali ke database Turso agar data demo (admin, member, sesi, turnamen) tersedia.

## Fitur

### Anggota
- **Registrasi email + password** — akun berstatus *pending* sampai di-approve admin.
- **Profil & caption** — edit nama, caption, warna avatar; ganti password.
- **Jadwal main** — lihat sesi terdekat, list pemain yang sudah join, sisa slot, waitlist, alamat lapangan, dan tombol buka Google Maps.
- **Pemakaian lapangan manual** — admin menandai hadir/tidak hadir peserta terdaftar, menambah walk-in anggota, dan mencatat guest/non-anggota yang ikut main. Guest ikut dihitung saat biaya sesi dibagi.
- **Pembagian lapangan** — setiap sesi punya jumlah lapangan (1–12). Admin menempatkan 4 pemain per lapangan; pembagian tampil di halaman publik sesi.
- **Rotasi babak** — untuk sistem gantian, admin bisa membuat beberapa babak (mis. 19:00–20:00, 20:00–21:00), masing-masing berisi 4 pemain per lapangan. Pemain boleh berbeda di setiap babak.
- **Game Dashboard admin** — monitor semua game per lapangan: status sudah/belum dicatat, pemain, skor, dan delta MMR per pemain. Auto-refresh tiap 15 detik supaya koordinator lapangan bisa pantau bersama.
- **Match casual / skor opsional** — admin bisa mencatat match tanpa MMR. Skor boleh dikosongkan; pemenang bisa dipilih langsung atau dari detail set 1–3. Tidak mengubah MMR/win rate/achievement/poin, dan tetap tercatat di riwayat sesi beserta nomor lapangan.
- **Denda no-show** — nominal denda per sesi bisa diatur admin. Peserta yang sudah join tapi ditandai tidak hadir otomatis dapat denda; statusnya bisa belum bayar, lunas, atau dibebaskan. Member melihat dendanya di profil dan detail sesi.
- **Join / leave sesi** — otomatis masuk waitlist saat penuh; slot waitlist naik saat ada yang keluar.
- **Ranking & MMR** — leaderboard dengan level klub **A1–D2**, statistik match, win rate.
- **Poin & cosmetics** — kumpulkan poin, beli **frame avatar**, **special title**, **pet animasi**, dan **banner profil**. Item langsung masuk koleksi, otomatis terpasang, dan tampil di header, profil, serta leaderboard.
- **Banner profil** — seperti banner LinkedIn tapi lebih playful: upload foto sendiri, atur posisi vertikal, lalu timpa dengan animasi **Grass Shadow**, **Black Hole 2D**, **Aurora Drift**, **Sakura Breeze**, **Star Dust**, atau **Retro Grid**.
- **Pet interaktif** — 17 item pet dengan banyak varian: **Bird** (11 varian), **Eagle** (uncommon), **Dodo** (rare), **Penguin** (legendary), **Cat** (5), **Dog** (6), **Corgi** (epic), **Snake** (9), **Monkey** (3), **Capybara** (2), **Mouse** (4), **Bear** (3, legendary), **Sheep** (3, rare), **Moose** (epic), **Aquatic** (6), **Critters** (8), dan **Mammoth** (legendary). Satu pembelian per spesies mencakup semua variannya. Di toko, klik thumbnail varian untuk preview besar; klik pet untuk animasi spesial + speech bubble.
- **Pet Jungle Sprint** — di detail sesi, semua pet peserta kumpul di scene hutan, lengkap dengan nama pemain. Bisa mulai lomba lari, reroll pemenang, dan klik pet untuk lihat aksi spesialnya.
- **Tema website** — 5 pilihan: Court Green, Midnight Blue, Sakura, Cyber Violet, Ember. Ganti lewat ikon palet di header; tersimpan di cookie + profil.
- **Achievements & session streak** — 27 achievement otomatis dari kehadiran, streak, match, upset, partner unik, dan progress MMR. Api streak membesar tiap milestone 5/10/20/30/50 minggu.
- **Membership** — Basic gratis, Club, dan Pro. Benefit aktif setelah pembayaran diverifikasi admin; masa aktif dihitung otomatis.
- **Raket & info** — katalog spek raket, panduan memilih, tips teknik, dan berita klub.
- **Turnamen** — tab bulanan/tahunan/spesial, format singles/doubles/mixed/**team**, pendaftaran, klasemen, hasil match.
- **Template turnamen** — admin bisa membuat template format sendiri, termasuk susunan partai team (3 ganda putra A/B/C + ganda campuran + ganda putri), best of, poin, dan kuota putra/putri.
- **Turnamen tim** — admin membuat tim, mengatur anggota, mencatat team match, dan klasemen tim dihitung otomatis.
- **Randomize tim** — bagi pemain ke beberapa tim secara otomatis dengan kuota putra/putri dan balancing MMR. Format partai bisa disusun sendiri atau memakai preset.

### Admin
- **Approval anggota** — approve/reject pendaftar, aktifkan kembali akun yang ditolak.
- **Kelola sesi** — buat dan **edit jadwal** (tanggal, jam, venue, court, alamat, link Maps, kapasitas, level, catatan), tutup/buka pendaftaran, tandai selesai/batal.
- **Kehadiran** — tandai hadir (+10 poin sekali per sesi), tambah walk-in.
- **Catat match** — singles/doubles, hitung MMR Elo dan poin otomatis, riwayat hasil.
- **Kelola sesi** — buat/edit jadwal, atur status, absensi manual, walk-in anggota, guest non-anggota, biaya sesi, dan denda no-show.
- **Kelola turnamen** — buat turnamen dari template/custom, atur status, tambah/hapus peserta, catat hasil, catatan juara.
- **Kelola tim** — buat tim, tambah/keluarkan anggota, atur seed, catat hasil team match, lihat klasemen tim.
- **Randomize tim** — pilih pool pemain, jumlah tim, format partai custom, lalu acak dengan snake draft per gender + balancing MMR. Hasil bisa di-reroll sebelum disimpan.
- **Kelola gender** — admin bisa mengatur gender anggota di halaman Kelola Anggota; pemain juga bisa mengisi sendiri di profil.
- **Cosmetics** — tambah item digital dengan tipe (frame/title/pet/background), rarity, style/teks/emoji/tema banner, harga poin, dan aktif/nonaktif. Buka **Atur nama & harga** di tiap item untuk mengubah harga/nama; item bawaan memakai nama default yang terkunci, tetapi harganya tetap bisa diubah.
- **Riwayat pembelian** — semua transaksi kosmetik tercatat otomatis; tidak perlu approval atau pengiriman.
- **Membership & pembayaran** — verifikasi transfer/QRIS/cash, aktivasi paket otomatis, pantau masa aktif, dan riwayat invoice.
- **Pencatatan bola & biaya** — catat pemakaian shuttlecock, sewa court, atau biaya lain per sesi; hitung total dan biaya per pemain.
- **Kelola anggota** — adjustment poin dengan alasan (tercatat di ledger), lihat MMR/poin/rank.

## Sistem poin & MMR

| Aksi | Poin |
| --- | --- |
| Hadir sesi | +10 |
| Menang match | +25 |
| Kalah match | +5 |
| Bonus / adjustment admin | manual |

### Cosmetic system

| Slot | Contoh | Efek tampilan |
| --- | --- | --- |
| Frame avatar | Neon Circuit, Golden Ace, Galaxy Legend | Border gradien + glow di avatar |
| Special title | Net Ninja, Court Wizard, Smash King | Badge title di kartu pemain & ranking |
| Pet | 🐦 Bird, 🦅 Eagle, 🦤 Dodo, 🐧 Penguin, 🐱 Cat, 🐶 Dog, 🐕 Corgi, 🐍 Snake, 🐵 Monkey, 🦫 Capybara, 🐭 Mouse, 🐻 Bear, 🐑 Sheep, 🦌 Moose, 🐟 Aquatic, 🐾 Critters, 🦣 Mammoth | Satu item = semua varian spesies; varian tampil otomatis per member, klik untuk animasi spesial |
| Banner profil | 🌿 Grass Shadow, 🕳️ Black Hole 2D, 🌌 Aurora Drift, 🌸 Sakura Breeze, ✨ Star Dust, 🟪 Retro Grid | Background foto upload + overlay animasi di header profil dan profil publik |

Setiap pemain hanya bisa memakai satu item per slot. Pembelian langsung memotong poin, menambahkan item ke koleksi, dan memasangnya otomatis. Item bisa dilepas/dipasang ulang kapan saja dari halaman Profil.

#### Banner profil & upload foto

Banner adalah cosmetic yang bisa di-redeem dengan poin. Setelah membeli salah satu background, member membuka **Banner Studio** di halaman Profil untuk:

- upload foto JPG/PNG/WebP (dikompres otomatis di browser),
- mengatur posisi vertikal foto,
- mengganti tema banner di antara background yang sudah dimiliki,
- menghapus foto jika ingin memakai gradient tema saja.

Foto disimpan sebagai data URL terkompresi di tabel `user_banners`, bukan di tabel `users`, supaya query leaderboard/admin tidak ikut memuat gambar besar. Overlay partikel memakai **tsParticles** (`@tsparticles/engine` + `@tsparticles/slim`); efek grass, black hole, aurora, dan grid dibuat dengan CSS/SVG agar tetap ringan. Banner tampil di halaman **Profil Saya** dan **profil publik pemain**.

#### Pet Jungle Sprint

Detail setiap sesi punya scene **Jungle Sprint**:

- Mengumpulkan pet dari semua peserta sesi (joined/attended) beserta nama pemain.
- Peserta yang belum punya pet ikut sebagai **Shuttle Rookie** 🏸.
- Tombol **Mulai lomba** membuat semua pet berlari dari start ke finish dengan kecepatan acak.
- Pemenang ditampilkan dengan crown, medali 🥇🥈🥉, dan banner juara.
- **Lomba lagi** mengacak ulang kecepatan dan pemenang.
- Pet tetap interaktif: klik untuk memicu animasi spesial + speech bubble.

Scene dibuat dengan CSS (canopy, vines, fireflies, bushes, lane lines) dan `PetSprite` yang sudah ada. Tidak ada data hasil lomba yang disimpan—ini murni animasi sosial per sesi.

### Tema

Tema mengganti aksen, background, panel, dan glow seluruh website, bukan hanya halaman profil:

- **Court Green** — lime + hijau lapangan (default)
- **Midnight Blue** — cyan + biru malam
- **Sakura** — pink + plum
- **Cyber Violet** — violet neon + indigo
- **Ember** — oranye + amber

Pilihan tema disimpan di cookie perangkat dan di kolom `theme` user, jadi tetap kebawa saat login dari perangkat yang sama.

### Modal & konfirmasi

Semua aksi yang butuh konfirmasi (hapus, batalkan, nonaktifkan, beli item, dll.) memakai **modal custom**—bukan `window.confirm` bawaan browser. Modal punya backdrop blur, animasi masuk, ikon sesuai tingkat bahaya, tombol Batal/Ya, focus trap, dukungan tombol Escape, klik backdrop untuk menutup, dan pengembalian fokus ke tombol pemicu.

### Achievement & session streak

Achievement dihitung otomatis dari data aktivitas:

- **Attendance** — First Step, Rajin Main (10 sesi), Iron Member (25), Half Century (50).
- **Session streak** — On Fire (5 minggu), Blazing (10), Inferno (20), Wildfire (30), Eternal Flame (50).
- **Match & win** — First Rally, Match Regular, Match Machine, Winning Habit, Hot Hand, On a Roll.
- **Giant Slayer** — menang melawan lawan dengan rata-rata MMR lebih tinggi (1/5/10 kali).
- **Partner** — Social Butterfly (3 pasangan), Dynamic Duo (5), Partner Collector (10).
- **MMR** — MMR Climber (+50), MMR Grinder (+150), MMR Monster (+300).
- **Level** — Naik Kelas (B1), Elite (A3), Top of the Club (A1).

Streak dihitung dari **minggu berturut-turut punya sesi yang dihadiri**. Flame tampil di header, profil, dan ranking; ukurannya naik di milestone 5, 10, 20, 30, dan 50 minggu. Seed menyiapkan histori 11 minggu untuk beberapa anggota agar flame langsung terlihat.

### Membership & payment

| Paket | Harga | Durasi | Benefit utama |
| --- | --- | --- | --- |
| Basic | Gratis | 10 tahun | Jadwal, ranking, cosmetics, komunitas |
| Club | Rp150.000 | 90 hari | Prioritas slot, diskon turnamen, free stringing |
| Pro | Rp450.000 | 180 hari | Semua Club + shuttlecock bulanan, coaching, jersey |

Alur pembayaran dibuat **manual + verifikasi admin** (tanpa gateway): member mengajukan paket, memilih transfer/QRIS/cash, mendapat invoice, lalu admin memverifikasi. Setelah diverifikasi, membership langsung aktif dan paket lama otomatis expired. Cek demo: Budi punya Club aktif; Putri punya pengajuan Pro yang menunggu verifikasi.

### Pencatatan bola & biaya sesi

Admin dapat mencatat pemakaian shuttlecock (jumlah, satuan, harga, siapa yang bayar) atau biaya court/lainnya per sesi. Sistem menghitung total biaya dan estimasi biaya per pemain. Contoh seed: sesi Friday Night Smash mencatat sewa court Rp720.000 + 6 shuttlecock Rp210.000.

### Absensi manual, walk-in, guest & denda no-show

Di halaman admin detail sesi:

- **Peserta terdaftar** bisa ditandai **Hadir** atau **Tidak hadir** secara manual.
- **Walk-in anggota** yang tidak daftar tapi ikut main bisa ditambahkan dari daftar anggota approved; otomatis tercatat hadir dan dapat +10 poin.
- **Guest / non-anggota** bisa dicatat dengan nama dan catatan. Guest ikut dihitung dalam pembagian biaya sesi.
- **Denda no-show** punya nominal per sesi yang bisa diatur saat membuat/mengedit sesi atau langsung dari panel denda. Default seed Rp25.000; isi 0 untuk menonaktifkan.
- Saat peserta berstatus **Terdaftar** ditandai **Tidak hadir**, sistem otomatis membuat denda `unpaid`. Kalau nominal diubah setelahnya, denda yang belum dibayar ikut diperbarui.
- Denda bisa ditandai **Lunas**, **Dibebaskan**, atau diaktifkan lagi. Jika peserta dikoreksi menjadi hadir, denda yang masih `unpaid` otomatis dihapus.
- Member melihat denda di halaman **Profil → Denda sesi** dan sebagai alert di detail sesi terkait.

Seed demo menyertakan 2 guest di sesi Friday Night Smash dan 1 denda no-show Rp25.000 untuk Nadia.

### Pembagian lapangan & match casual

- Jumlah lapangan diatur per sesi (1–12) saat membuat/mengedit sesi, atau langsung lewat tombol **+ Tambah lapangan** / **−** di panel pembagian lapangan.
- Kalau sesi sudah punya **Game session/rotasi**, panel lineup awal disembunyikan supaya tidak dobel input. Board game jadi sumber utama.
- Di halaman admin sesi, panel **Pembagian lapangan** menyediakan 4 slot pemain untuk tiap lapangan. Satu pemain hanya boleh masuk satu slot; pilihan divalidasi server.
- **Pembagian lapangan** adalah lineup awal/snapshot. Untuk sistem gantian (mis. 3 jam 1 lapangan dipakai beberapa kelompok), gunakan panel **Game session**:
  - tambah babak/slot dengan label dan jam mulai/selesai,
  - isi 4 pemain per lapangan untuk babak tersebut,
  - satu pemain hanya boleh muncul sekali dalam satu babak, tetapi boleh muncul di babak berbeda,
  - nomor **Game 1–akhir** dihitung otomatis dari urutan lapangan yang terisi (mis. Babak 1 Lap. 1 = Game 1, Babak 1 Lap. 2 = Game 2, Babak 2 Lap. 1 = Game 3),
  - halaman publik sesi menampilkan susunan rotasi per babak.
- Klik **Catat hasil game ini** di board game → form hasil terisi otomatis dengan 4 pemain + lapangan, dan pemain dikunci sesuai game.
- Toggle **Ranked MMR / Casual**:
  - **Ranked** — pilih pemenang (Tim 1/Tim 2), atau isi skor akhir, atau isi detail set. MMR/poin/achievement dihitung dari pemenang.
  - **Casual** — tanpa MMR dan tanpa poin. Skor/set opsional; tidak perlu mengisi apa-apa.
- **Detail set (opsional)** mendukung sampai 3 set. Kalau tidak diisi, cukup pilih pemenang atau isi skor akhir.
- Match casual tanpa skor akan ditampilkan sebagai **Tanpa skor** dan **Tanpa MMR**.

Seed demo sesi Friday Night Smash punya pembagian 2 lapangan (4 pemain/lapangan), 2 babak rotasi (4 game) dengan pemain berbeda, dan satu match casual di lapangan 2 tanpa skor.

### Game Dashboard

Admin bisa membuka **Dashboard game** dari halaman kelola sesi (`/admin/sessions/[id]/dashboard`). Tampilannya:

- kolom per lapangan,
- strip **Pemain & pet** di atas dashboard (pet bisa diklik),
- kartu **G1–GN** berisi 4 pemain,
- status **Sudah dicatat / Belum dicatat / Belum lengkap / Casual**,
- skor match atau detail set 1–3,
- delta MMR per pemain (mis. `Budi +6`, `Rizky +8` vs `Andi -8`, `Dimas -6`),
- auto-refresh tiap 15 detik + tombol refresh manual.

Status “sudah dicatat” dicocokkan dari match dengan 4 pemain yang sama di lapangan tersebut. Cocok untuk 2–3 koordinator lapangan yang memantau dari perangkat berbeda.

### Turnamen & template tim

Admin dapat membuat template turnamen sendiri dari `/admin/tournaments/templates`:

- format: singles, doubles, mixed, atau **team**
- susunan partai team (custom): tunggal/ganda putra, tunggal/ganda putri, ganda campuran
- kuota pemain putra/putri dihitung otomatis dari susunan partai
- best of 1/3/5
- poin menang 11/15/21
- maksimal peserta/tim

Saat membuat turnamen, pilih template untuk mengisi format, susunan match, team size, best of, dan poin secara otomatis — atau buat custom.

Untuk format **team**, peserta adalah tim. Admin bisa:

1. Menyusun format partai di template/turnamen, misalnya **3 ganda putra (A/B/C) + 1 ganda campuran + 1 ganda putri** = 7 putra + 3 putri = 10 pemain/tim.
2. Membuka halaman detail turnamen → **Randomize tim**.
3. Memilih pool pemain, jumlah tim (mis. 6 tim), prefix nama tim, dan format partai.
4. Klik **Acak tim** untuk melihat preview roster + lineup per partai, lalu **Acak ulang** jika ingin variasi lain.
5. Menyimpan pembagian; sistem membuat tim dan mengisi anggota secara otomatis.

Randomizer memakai **snake draft per gender** dan pengelompokan MMR agar kekuatan tim seimbang, dengan kuota putra/putri sesuai format. Jika turnamen sudah punya hasil team match, admin harus mengonfirmasi reset karena tim lama akan diganti.

Tim juga bisa dikelola manual: buat tim, tambah/keluarkan anggota, atur seed, catat skor team match. Klasemen tim dihitung dari wins, losses, dan selisih poin. Team match tidak mengubah MMR individu—MMR tetap dari match singles/doubles biasa.

Seed demo menyertakan **Team Battle 2026** dengan 3 tim (Smash Alpha, Bravo, Charlie), 10 pemain per tim (7 putra + 3 putri), format 5 match, dan 3 hasil team match.

### Raket & news

Katalog **8 raket** dengan spek balance, flex, berat, tension, level, dan rentang harga. Halaman **News** berisi 5 artikel: cara memilih raket, teknik dasar, rotasi doubles, jenis raket, dan berita championship. Konten dikelola lewat seed/database.

MMR memakai **Elo rating** (mulai 1200):
- K-factor 32 untuk singles, 24 untuk doubles.
- Setiap pemain dihitung terhadap rata-rata MMR tim lawan.
- Menang lawan MMR lebih tinggi = kenaikan lebih besar; kalah dari yang lebih lemah = penalti lebih besar.

### Pembagian level

| Level | MMR | Arti |
| --- | --- | --- |
| **A1** | 1800+ | Level tertinggi — pemain terkuat di klub, sering juara internal, atau mantan atlet |
| **A2** | 1700–1799 | Elite+ — konsisten di level atas, penantang juara |
| **A3** | 1600–1699 | Elite — teknik dan taktik matang |
| **B1** | 1500–1599 | Menengah atas+ — solid dan taktis, siap menembus A |
| **B2** | 1400–1499 | Menengah atas — mulai taktis, belum konsisten |
| **B3** | 1300–1399 | Menengah atas awal — dasar baik, konsistensi kurang |
| **C1** | 1200–1299 | Menengah bawah — bisa rally, footwork masih bolong |
| **C2** | 1100–1199 | Menengah bawah — kontrol dan posisi belum stabil |
| **C3** | 1000–1099 | Dasar — masih banyak kesalahan sendiri |
| **D1** | 900–999 | Pemula — mulai bisa servis dan rally pendek |
| **D2** | <900 | Pemula baru — baru mengenal grip, servis, dan raket |

A1 adalah level tertinggi, D2 terendah. Pemain baru mulai di **1200 MMR (C1)**. Level naik/turun otomatis mengikuti hasil match — terpisah dari poin cosmetics. Admin dapat melihat level anggota di halaman Kelola Anggota.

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
      admin/           # dashboard, approvals, sessions, tournaments + templates, cosmetics, membership, purchases, players
      sessions/        # jadwal & detail + join + biaya sesi
      tournaments/     # tab bulanan/tahunan + detail
      leaderboard/     # ranking MMR + level + streak
      rewards/         # cosmetic shop + equip
      rackets/         # katalog spek raket
      news/            # berita & panduan + detail artikel
      membership/      # paket & pembayaran member
      players/[id]/    # profil publik + achievements
      profile/         # profil sendiri + achievements
  components/
    admin/             # form & nav admin
    auth/              # form login/register
    achievements.tsx   # grid achievement
    cosmetics.tsx      # frame/title/pet renderer
    banner-backdrop.tsx # banner foto + efek tema
    banner-particles.tsx # partikel tsParticles
    banner-studio.tsx  # upload & atur banner
    pet-jungle.tsx     # scene kumpul pet + lomba lari per sesi
    streak.tsx         # flame, pill, streak panel
    ui/                # modal custom, alert, tombol, stat card
  lib/
    actions/           # server actions (auth, member, admin)
    achievements.ts    # progress + definisi achievement
    auth.ts            # scrypt hash + cookie session
    db.ts              # SQLite lokal / Turso libSQL + schema bootstrap
    banners.ts         # tema banner + metadata animasi
    cosmetics.ts       # style frame, title, rarity
    fines.ts           # label & style status denda sesi
    pets.ts            # spesies, varian, dan posisi sprite pet
    theme.ts           # daftar tema & validasi
    streak.ts          # milestone & label streak (client-safe)
    mmr.ts             # kalkulasi Elo
    points.ts          # ledger poin
    queries.ts         # query + tipe data
    schema.sql         # skema database
scripts/seed.mjs       # data demo
```

## Credits aset

- **Pet sprites (Tiny, Tiny Heroes – Animals)** — by **Kacper Woźniak**, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source: [thkaspar.itch.io/tth-animals](https://thkaspar.itch.io/tth-animals). Dimodifikasi: crop frame 16×16, scale, dan animasi CSS.
- **Pet sprites (Cute Pixel Animals)** — by **hoanglam.bk57 / simplepixelart.com**, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source: [OpenGameArt](https://opengameart.org/content/cute-pixel-animals). Dipakai untuk varian cat, parrot, cockatoo, monkey, gorilla, chimpanzee, dan corgi.
- **Capybara sprite** — by **Rainloaf**, from [Simple Capybara Sprite Sheet](https://rainloaf.itch.io/capybara-sprite-sheet). Dipakai dengan kredit sesuai terms of use; crop dan recolour untuk varian albino.
- File aset: `public/pets/`; detail di `public/pets/CREDITS.md`.

## Catatan untuk produksi

Mode lokal memakai file SQLite (`data/badminton.db`). Untuk Vercel/serverless, gunakan **Turso** seperti panduan di atas — `src/lib/db.ts` otomatis memilih remote libSQL jika `TURSO_DATABASE_URL` tersedia.

Sebelum dipakai publik:
1. Hapus akun demo / ganti password admin.
2. Tambahkan rate limiting pada login & register.
3. Tambahkan verifikasi email (opsional) dan audit log admin.
4. Gunakan secret acak untuk session (saat ini token disimpan di DB).
5. Backup database secara rutin (Turso menyediakan backup/point-in-time).

## Roadmap

- Bracket turnamen otomatis (single/double elimination).
- Cosmetic musiman / limited edition dan efek nama berwarna.
- Notifikasi WhatsApp/email untuk approval & sesi.
- Statistik head-to-head dan grafik MMR per bulan.
- PWA + offline check-in di venue.
- Payment gateway (Midtrans/Xendit) untuk membership & biaya sesi.
