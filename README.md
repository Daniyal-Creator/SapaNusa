# SapaNusa

Website belajar bahasa daerah Indonesia: materi bertingkat, latihan bicara dengan AI, dan dua game multipemain. Dibuat untuk IDN International Festival 2026 (Web Design and Development).

## Fitur

- **Beranda dengan Peta Bahasa Nusantara.** Pilih wilayah di peta Indonesia untuk mendengar sapaan dalam bahasa daerahnya. Ada pilihan tanpa peta untuk pengguna keyboard dan pembaca layar.
- **Masuk, Daftar, dan onboarding 3 langkah:** asal daerah, Bahasa Dikuasai beserta tingkat kelancarannya, dan Bahasa Target lewat peta Pulau Jawa. Nusa memandu di samping form dengan 7 ekspresi yang bereaksi pada setiap pilihan, menyapa dalam bahasa yang dipilih di peta, dan melompat dengan konfeti saat selesai.
- **Belajar bertingkat** untuk Bahasa Jawa dan Sunda. Pelajaran berisi soal pilihan ganda, susun kata, isi kalimat, dan Soal Ucapan dengan koreksi per kata. Ada XP, Level, dan Hari Beruntun.
- **Adu Kosakata:** duel 1 lawan 1 lewat Kode Room. Jawaban benar pertama menyerang Nyawa lawan. Ada lobby dengan status siap, dan pilihan Bot Latihan.
- **Coba Adu Kosakata tanpa akun** di `/coba-adu-kosakata`: pilih salah satu dari 20 bahasa daerah di peta, lalu lawan Nusa 3 soal. Skor demo tidak disimpan. Di beranda ada video cuplikan Adu Kosakata yang diputar otomatis tanpa suara, dengan tombol untuk menyalakan suara.
- **Latihan Bicara dengan AI:** tiga mode (Teman Ngobrol, Guru Koreksi, Latihan Kartu). Pelajar bisa bicara atau mengetik. Balasan Nusa muncul bertahap, dan kartu Catatan Koreksi tampil di bawah kalimat pelajar.
- **Ruang Peran:**
  - Cari lawan dengan Level setara, lalu memilih Kartu Roleplay.
  - Sesi 5 menit dengan Tujuan yang tercentang otomatis, transkrip berjalan, dan Peringatan saat diam, keluar topik, atau berkata kasar.
  - Mode Latihan Solo dengan Nusa sebagai lawan bicara.
  - Laporan Koreksi pribadi dengan skor, sub-skor, dan Penilaian Sesama.
- **Profil:** Level dan XP per bahasa, lemari baju adat Nusa, riwayat, laporan tersimpan, pengaturan, dan tombol keluar.
- **Responsif** mulai lebar 360 px sampai desktop penuh. Seluruh alur bisa dipakai dengan keyboard, dan animasi mengikuti `prefers-reduced-motion`.

## Tech stack

| Bagian        | Yang dipakai                                                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework     | Next.js 16.5 (App Router, Server Actions, Cache Components), React 19.3, TypeScript                                                              |
| Tampilan      | Tailwind CSS 4, `lucide-react` untuk ikon, font Baloo 2 dan Plus Jakarta Sans                                                                    |
| Validasi      | Zod 4 untuk form, Server Action, dan keluaran AI                                                                                                 |
| Pengujian     | Vitest untuk aturan domain, Playwright untuk alur browser di 360 px dan 1280 px                                                                  |
| Kualitas kode | ESLint dan Prettier                                                                                                                              |
| Backend       | Supabase (Auth, Database, Realtime), Drizzle ORM, Vercel AI SDK dengan DeepSeek lewat Netra, Groq (transkripsi Whisper), Deepgram (TTS), LiveKit |

### Layanan yang dipakai

- **Supabase:** Auth, database PostgreSQL (dibaca dan ditulis lewat Drizzle hanya dari server; RLS aktif tanpa policy), dan Realtime untuk lobby, Adu Kosakata, pemilihan kartu, dan transkrip Ruang Peran.
- **Groq:** Whisper `whisper-large-v3-turbo` untuk Soal Ucapan, Latihan AI, dan transkrip Ruang Peran.
- **Deepgram:** Flux TTS untuk suara Nusa, dengan suara Dewi atau Rizky.
- **Netra:** DeepSeek untuk balasan Nusa, Catatan Koreksi, dan pemeriksaan topik Ruang Peran.
- **LiveKit Cloud:** suara dan kamera antarpemain di sesi Ruang Peran berpasangan.

Materi, kosakata, dan Kartu Roleplay disimpan di kode (`lib/db/`), bukan di database.

## Menjalankan secara lokal

Butuh Node.js 24, versi yang sama dengan Vercel dan CI.

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Perintah lain:

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
npm run typecheck     # TypeScript
npm test              # Vitest
npm run test:e2e      # Playwright (menjalankan server dev sendiri bila belum ada)
npm run build         # build produksi
npm run db:generate   # buat migrasi dari skema Drizzle
npm run db:migrate    # jalankan migrasi ke Supabase
npm run demo:setup    # buat atau atur ulang akun demo juri
```

Aturan cabang, pull request, dan merge ada di [CONTRIBUTING.md](CONTRIBUTING.md).

## Variabel lingkungan

Salin `.env.example` menjadi `.env.local` lalu isi semua nilainya. Kunci tanpa awalan `NEXT_PUBLIC_` hanya dibaca server.

**Migrasi database.** File SQL ada di `drizzle/`. Setelah mengubah `lib/db/schema.ts`, jalankan `npm run db:generate` untuk membuat migrasi baru, lalu `npm run db:migrate` untuk menerapkannya ke Supabase lewat `DATABASE_MIGRATION_URL`. Proyek Supabase baru cukup menjalankan `npm run db:migrate` sekali.

**Masuk dengan Google.** Tidak butuh variabel baru di aplikasi; alamat kembali dibangun dari domain tempat aplikasi berjalan. Siapkan sekali:

1. Google Cloud Console → Google Auth Platform:
   - Branding: App name `SapaNusa` dan email support. Jangan unggah logo, karena itu memicu verifikasi Google.
   - Audience: External, status Testing. Tambahkan Gmail setiap orang yang akan mencoba ke Test users (maksimal 100).
   - Data Access: scope `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`.
   - Clients → Web application. Authorized JavaScript origins `http://localhost:3000`, Authorized redirect URIs `https://<project>.supabase.co/auth/v1/callback`.
2. Supabase → Authentication:
   - Sign In / Providers → Google: aktifkan, isi Client ID dan Client Secret dari langkah 1.
   - URL Configuration: Site URL `http://localhost:3000`, Redirect URLs `http://localhost:3000/**`.

Pastikan provider aktif dengan membuka `https://<project>.supabase.co/auth/v1/settings` (header `apikey` berisi publishable key): `external.google` harus `true`. Tes e2e tombol Google bergantung pada ini.

**Sebelum rilis produksi.** Tanpa langkah ini, Supabase diam-diam mengarahkan pengguna produksi ke localhost dan Google menolak semua email di luar Test users:

- Buat halaman kebijakan privasi di situs.
- Supabase → URL Configuration: ganti Site URL ke URL produksi, tambahkan `https://<URL-produksi>/masuk/google` dan `https://*-<tim>.vercel.app/**` (preview) ke Redirect URLs.
- Google Auth Platform → Branding: isi Application home page, privacy policy link, dan Authorized domains dengan domain produksi. Lalu Audience → Publish app sampai statusnya In production.

**Tes e2e.** `npm run test:e2e` memakai proyek Supabase yang sama dan menghapus akun tesnya (`@sapanusa.test`) setelah selesai. Layanan berbayar tidak dipanggil:

- Server tes dijalankan tanpa kunci Groq, Deepgram, dan Netra.
- Route yang memakainya dicegat di browser (`tests/e2e/service-mocks.ts`), termasuk token LiveKit, sehingga sesi berpasangan dites tanpa panggilan suara.
- Mikrofon palsu Chromium memutar `tests/e2e/fixtures/fake-speech.wav`.

| Variabel                                                           | Untuk                       |
| ------------------------------------------------------------------ | --------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Klien Supabase              |
| `SUPABASE_SECRET_KEY`, `DATABASE_URL`, `DATABASE_MIGRATION_URL`    | Server Supabase dan Drizzle |
| `GROQ_API_KEY`                                                     | Speech-to-text              |
| `DEEPGRAM_API_KEY`                                                 | Suara Nusa (TTS)            |
| `NETRA_API_KEY`, `AI_MODEL_ID`                                     | Balasan dan koreksi AI      |
| `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `NEXT_PUBLIC_LIVEKIT_URL` | Panggilan Ruang Peran       |

## Akun demo untuk juri

- Email: `demo@sapanusa.id`
- Kata sandi: `sapanusa123`

Akun demo sudah selesai onboarding, punya Bahasa Target Sunda dan Jawa, menyelesaikan Unit pertama kedua bahasa (Adu Kosakata dan Ruang Peran Bahasa Jawa terbuka), dan punya Hari Beruntun 5 hari. Siapkan ulang akun ini sebelum penjurian dengan:

```bash
npm run demo:setup   # butuh nilai Supabase di .env.local
```

Pendaftaran akun baru juga bisa dicoba dan langsung masuk ke onboarding.

**Tips mencoba:**

- Ruang Peran Bahasa Sunda masih terkunci di data demo, jadi pakai Bahasa Jawa.
- Ruang Peran berpasangan butuh dua akun: buat Room lalu bagikan Kode Room, atau tekan Cari Lawan di dua browser. Sendirian, pilih Mode Latihan Solo.

## Penggunaan AI dalam pengembangan

- Kode, tes, dan dokumen teknis proyek ini ditulis dengan bantuan **Claude Code** (Anthropic) sebagai asisten pemrograman. AI juga dipakai untuk mengolah data batas provinsi menjadi peta yang ringan.
- Mockup antarmuka dirancang bersama **Claude**.
- Video cuplikan Adu Kosakata dibuat dengan **[Remotion](https://www.remotion.dev/)** (kode animasi React di folder `video/`, ditulis dengan bantuan Claude Code). Remotion gratis untuk individu dan tim sampai 3 orang ([lisensi Remotion](https://www.remotion.dev/license)).
- Nusa berbaju pangsi dan iket Sunda yang memandu onboarding (`public/nusa/sunda-rig/`) dirakit dari 19 potongan gambar (kepala, iket, mata, alis, empat bentuk mulut, lengan, kaki, ekor) yang dibuat dengan generator gambar AI memakai gambar Nusa milik tim sebagai referensi. Pembersihan potongan, konversi ke WebP, kerangka sendi, ekspresi, kedip, gerak mulut, dan renderer canvas dikerjakan dengan bantuan Claude Code.
- Busana Nusa daerah (`public/nusa/costumes/`): Betawi, Batak Toba, Bali, Melayu, Minang, Palembang, dan Sasak (ekspresi senang, sedih, bosan), serta set bersendi Aceh, Lampung, Jawa Tengah, DI Yogyakarta, Jawa Timur, Banten, Gorontalo, Sulawesi Barat, Sulawesi Tenggara, Kalimantan Utara, Maluku Utara, Ambon, Banjar, Bugis, Dayak, Kaili, Kutai, Manado, NTT, dan Papua beserta wajah ekspresi kaget dan bingung bersama, dibuat dengan generator gambar AI dari gambar Nusa milik tim. Perakitan potongan sendi, penyesuaian wajah ekspresi ke tiap busana, penajaman, kompresi WebP, dan pergantian busana serta ekspresi di onboarding dikerjakan dengan bantuan Claude Code.
- Keputusan produk, review di browser, dan pemeriksaan akhir dilakukan oleh tim.
- Kalimat bahasa daerah di data contoh masih perlu diperiksa penutur asli sebelum versi final.

Di dalam produk, AI (DeepSeek lewat Netra) membuat balasan dan koreksi Latihan Bicara dengan AI, Mode Latihan Solo, Laporan Koreksi, dan pemeriksaan topik Ruang Peran.

## Sumber data

- **Batas provinsi pada peta:** [geoBoundaries](https://www.geoboundaries.org/) gbOpen IDN ADM1 (2017), dari © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright), lisensi [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Data disederhanakan dengan `node scripts/build-province-map.mts <geojson>` menjadi `public/maps/indonesia-provinces.json`. Atribusi juga tampil di bawah setiap peta.
- **Daftar provinsi, kabupaten, dan kota:** kode wilayah Kemendagri dari [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah), lisensi MIT, disalin ke `lib/regions/regencies.ts` agar dropdown asal daerah tidak bergantung pada layanan luar.
- **Materi, kosakata, dan Kartu Roleplay:** data contoh buatan tim di `lib/db/`.
- **Musik dan efek suara video Adu Kosakata:** dibuat sendiri dari rumus gelombang di `video/scripts/generate-sfx.ts` (tanpa sampel audio dari pihak lain), jadi bebas royalti. Gambar Nusa di video memakai aset maskot milik tim dari `public/nusa/`.

### Membuat ulang video Adu Kosakata

```bash
cd video
npm install
npm run studio   # pratinjau dan edit animasi di browser
npm run render   # buat efek suara, lalu render public/video/adu-kosakata.webm, .mp4, dan poster
```
