# SapaNusa

Website belajar bahasa daerah Indonesia: materi bertingkat, latihan bicara dengan AI, dan dua game multipemain. Dibuat untuk IDN International Festival 2026 (Web Design and Development).

## Fitur

- **Beranda dengan Peta Bahasa Nusantara.** Pilih wilayah di peta Indonesia untuk mendengar sapaan dalam bahasa daerahnya. Ada pilihan tanpa peta untuk pengguna keyboard dan pembaca layar.
- **Masuk, Daftar, dan onboarding 3 langkah:** asal daerah, Bahasa Dikuasai beserta tingkat kelancarannya, dan Bahasa Target lewat peta Pulau Jawa.
- **Belajar bertingkat** untuk Bahasa Jawa dan Sunda. Pelajaran berisi soal pilihan ganda, susun kata, isi kalimat, dan Soal Ucapan dengan koreksi per kata. Ada XP, Level, dan Hari Beruntun.
- **Adu Kosakata:** duel 1 lawan 1 lewat Kode Room. Jawaban benar pertama menyerang Nyawa lawan. Ada lobby dengan status siap, dan pilihan Bot Latihan.
- **Latihan Bicara dengan AI:** tiga mode (Teman Ngobrol, Guru Koreksi, Latihan Kartu). Pelajar bisa bicara atau mengetik. Balasan Nusa muncul bertahap, dan kartu Catatan Koreksi tampil di bawah kalimat pelajar.
- **Ruang Peran:**
  - Cari lawan dengan Level setara, lalu memilih Kartu Roleplay.
  - Sesi 5 menit dengan Tujuan yang tercentang otomatis, transkrip berjalan, dan Peringatan saat diam, keluar topik, atau berkata kasar.
  - Mode Latihan Solo dengan Nusa sebagai lawan bicara.
  - Laporan Koreksi pribadi dengan skor, sub-skor, dan Penilaian Sesama.
- **Profil:** Level dan XP per bahasa, lemari baju adat Nusa, riwayat, laporan tersimpan, pengaturan, dan tombol keluar.
- **Responsif** mulai lebar 360 px sampai desktop penuh. Seluruh alur bisa dipakai dengan keyboard, dan animasi mengikuti `prefers-reduced-motion`.

## Tech stack

| Bagian                    | Yang dipakai                                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework                 | Next.js 16.5 (App Router, Server Actions, Cache Components), React 19.3, TypeScript                                                              |
| Tampilan                  | Tailwind CSS 4, `lucide-react` untuk ikon, font Baloo 2 dan Plus Jakarta Sans                                                                    |
| Validasi                  | Zod 4 untuk form, Server Action, dan keluaran AI                                                                                                 |
| Pengujian                 | Vitest untuk aturan domain, Playwright untuk alur browser di 360 px dan 1280 px                                                                  |
| Kualitas kode             | ESLint dan Prettier                                                                                                                              |
| Backend yang direncanakan | Supabase (Auth, Database, Realtime), Drizzle ORM, Vercel AI SDK dengan DeepSeek lewat Netra, Groq (transkripsi Whisper), Deepgram (TTS), LiveKit |

### Status layanan luar

Akun, progres, XP, Room, Adu Kosakata, Cari Lawan, pemilihan Kartu Roleplay, dan Laporan Koreksi tersimpan di Supabase. Transkripsi memakai Whisper di Groq, dan suara Nusa memakai Deepgram Flux TTS, sedangkan balasan dan koreksi Nusa memakai DeepSeek lewat Netra. Yang masih disimulasikan hanya suara dan kamera antarpemain di sesi Ruang Peran berpasangan, sampai LiveKit dipasang.

## Menjalankan secara lokal

Butuh Node.js 20.9 atau lebih baru. Skrip pengolah peta di `scripts/` butuh Node.js 24.

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Perintah lain:

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
npm test              # Vitest
npm run test:e2e      # Playwright (menjalankan server dev sendiri bila belum ada)
npm run build         # build produksi
npm run db:generate   # buat migrasi dari skema Drizzle
npm run db:migrate    # jalankan migrasi ke Supabase
npm run demo:setup    # buat atau atur ulang akun demo juri
```

## Variabel lingkungan

Salin `.env.example` menjadi `.env.local`, isi nilai Supabase, lalu jalankan `npm run db:migrate` untuk membuat tabel. Tes e2e memakai proyek Supabase yang sama dan menghapus akun tesnya (`@sapanusa.test`) setelah selesai. Kunci tanpa awalan `NEXT_PUBLIC_` hanya dibaca server.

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
- Keputusan produk, review di browser, dan pemeriksaan akhir dilakukan oleh tim.
- Kalimat bahasa daerah di data contoh masih perlu diperiksa penutur asli sebelum versi final.

Di dalam produk, AI (DeepSeek lewat Netra) membuat balasan dan koreksi Latihan Bicara dengan AI, Mode Latihan Solo, dan Laporan Koreksi.

## Sumber data

- **Batas provinsi pada peta:** [geoBoundaries](https://www.geoboundaries.org/) gbOpen IDN ADM1 (2017), dari © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright), lisensi [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Data disederhanakan dengan `node scripts/build-province-map.mts <geojson>` menjadi `public/maps/indonesia-provinces.json`. Atribusi juga tampil di bawah setiap peta.
- **Materi, kosakata, dan Kartu Roleplay:** data contoh buatan tim di `lib/db/`.
