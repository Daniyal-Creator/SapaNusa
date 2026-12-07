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

| Bagian                    | Yang dipakai                                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Framework                 | Next.js 16.5 (App Router, Server Actions, Cache Components), React 19.3, TypeScript                                             |
| Tampilan                  | Tailwind CSS 4, `lucide-react` untuk ikon, font Baloo 2 dan Plus Jakarta Sans                                                   |
| Validasi                  | Zod 4 untuk form, Server Action, dan keluaran AI                                                                                |
| Pengujian                 | Vitest untuk aturan domain, Playwright untuk alur browser di 360 px dan 1280 px                                                 |
| Kualitas kode             | ESLint dan Prettier                                                                                                             |
| Backend yang direncanakan | Supabase (Auth, Database, Realtime), Drizzle ORM, Vercel AI SDK dengan DeepSeek lewat Netra, Deepgram, Azure AI Speech, LiveKit |

### Status layanan luar

Versi ini adalah **frontend lengkap dengan data contoh**. Layanan luar disimulasikan lewat modul adaptor di `lib/adapters/`. Antarmuka adaptor sama dengan versi akhir, jadi tampilan tidak perlu diubah saat layanan sungguhan dipasang.

Data akses ada di `lib/db/` dan saat ini membaca fixture atau memori server. Karena itu Room, laporan, dan pengaturan hilang saat server dimulai ulang.

Jalur gagal setiap simulasi bisa dicoba lewat parameter alamat:

| Parameter            | Efek                                     |
| -------------------- | ---------------------------------------- |
| `?suara=gagal`       | Pemutaran suara gagal; teks tetap tampil |
| `?transkripsi=gagal` | Transkripsi ucapan gagal                 |
| `?ucapan=salah`      | Soal Ucapan selalu kurang satu kata      |
| `?balasan=gagal`     | Balasan Nusa di Latihan AI gagal         |
| `?koreksi=gagal`     | Koreksi di Latihan AI gagal              |
| `?lobi=sepi`         | Tidak ada teman yang masuk ke lobby Room |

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
```

## Variabel lingkungan

Salin `.env.example` menjadi `.env.local`. Versi frontend ini **belum membutuhkan** variabel apa pun karena semua layanan masih disimulasikan. Daftar berikut disiapkan untuk backend. Kunci tanpa awalan `NEXT_PUBLIC_` hanya dibaca server.

| Variabel                                                           | Untuk                       |
| ------------------------------------------------------------------ | --------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`        | Klien Supabase              |
| `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`                        | Server Supabase dan Drizzle |
| `DEEPGRAM_API_KEY`                                                 | Speech-to-text              |
| `NETRA_API_KEY`, `AI_MODEL_ID`                                     | Balasan dan koreksi AI      |
| `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `NEXT_PUBLIC_LIVEKIT_URL` | Panggilan Ruang Peran       |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`                          | Text-to-speech              |

## Akun demo untuk juri

- Email: `demo@sapanusa.id`
- Kata sandi: `sapanusa123`

Login masih simulasi, jadi hanya akun demo yang bisa dipakai di halaman Masuk. Pendaftaran akun baru tetap bisa dicoba dan langsung masuk ke onboarding.

**Tips mencoba:**

- Kode Room `USANG7` adalah contoh Room yang sudah kedaluwarsa.
- Ruang Peran Bahasa Sunda masih terkunci di data demo, jadi pakai Bahasa Jawa.
- Di Cari Lawan, pilih "Setuju" pada tawaran perluasan (muncul setelah 30 detik) agar lawan cepat ditemukan. Bisa juga pilih Mode Latihan Solo.

## Penggunaan AI dalam pengembangan

- Kode, tes, dan dokumen teknis proyek ini ditulis dengan bantuan **Claude Code** (Anthropic) sebagai asisten pemrograman. AI juga dipakai untuk mengolah data batas provinsi menjadi peta yang ringan.
- Mockup antarmuka dirancang bersama **Claude**.
- Keputusan produk, review di browser, dan pemeriksaan akhir dilakukan oleh tim.
- Kalimat bahasa daerah di data contoh masih perlu diperiksa penutur asli sebelum versi final.

Di dalam produk, AI direncanakan untuk balasan dan koreksi Latihan Bicara dengan AI, Mode Latihan Solo, dan pelurus topik Ruang Peran. Di versi ini semuanya masih disimulasikan.

## Sumber data

- **Batas provinsi pada peta:** [geoBoundaries](https://www.geoboundaries.org/) gbOpen IDN ADM1 (2017), dari © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright), lisensi [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Data disederhanakan dengan `node scripts/build-province-map.mts <geojson>` menjadi `public/maps/indonesia-provinces.json`. Atribusi juga tampil di bawah setiap peta.
- **Materi, kosakata, dan Kartu Roleplay:** data contoh buatan tim di `lib/db/`.
