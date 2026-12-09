# Alur Kontribusi SapaNusa

Dokumen ini adalah aturan wajib bagi siapa pun yang mengirim kode ke repo ini. Ikuti langkahnya berurutan. Bila Anda menyerahkan pekerjaan ini ke alat otomatis, minta alat itu membaca dan mengikuti dokumen ini secara utuh.

## Ringkasan

1. Buat cabang dari `main` yang terbaru.
2. Kerjakan, lalu jalankan semua pemeriksaan lokal sampai hijau.
3. Push cabang dan buka pull request dengan template yang tersedia.
4. Bila cabang tertinggal atau konflik, merge `main` ke cabang Anda. Jangan rebase, jangan force-push.
5. Setelah semua pemeriksaan CI hijau, Anda boleh melakukan **Squash and merge** sendiri.

`main` selalu siap rilis: setiap perubahan di `main` langsung dideploy ke produksi oleh Vercel. Karena itu `main` hanya bisa diubah lewat pull request yang lolos CI.

## 1. Membuat cabang

```bash
git switch main
git pull origin main
git switch -c feat/adu-kosakata-timer
```

Nama cabang memakai awalan jenis pekerjaan dan deskripsi singkat dengan tanda hubung:

| Awalan      | Untuk                                              |
| ----------- | -------------------------------------------------- |
| `feat/`     | Fitur baru                                         |
| `fix/`      | Perbaikan bug                                      |
| `refactor/` | Merapikan kode tanpa mengubah perilaku             |
| `test/`     | Menambah atau memperbaiki tes                      |
| `docs/`     | Dokumentasi                                        |
| `chore/`    | Konfigurasi, dependensi, CI, dan pekerjaan lainnya |

Satu cabang untuk satu pekerjaan. Cabang dibuat pendek umurnya: buka pull request begitu pekerjaannya selesai, jangan ditumpuk berhari-hari.

## 2. Pemeriksaan sebelum push

Jalankan semuanya di root repo. CI menjalankan perintah yang sama, jadi bila di sini hijau, di CI juga hijau.

```bash
npm run lint
npm run format:check   # bila gagal, jalankan npm run format
npm run typecheck
npm test
npm run build
```

Untuk perubahan pada alur di browser (daftar, pelajaran, room), jalankan juga `npm run test:e2e`. Tes ini tidak dijalankan CI karena butuh kunci layanan asli.

Gunakan Node.js 24, sama dengan versi di Vercel dan CI.

## 3. Commit dan pull request

### Pesan commit dan judul pull request

Formatnya `jenis: deskripsi singkat` dalam Bahasa Indonesia, huruf kecil di awal deskripsi:

```
feat: soal ucapan dengan koreksi transkrip
fix: token LiveKit tidak mengalihkan ke onboarding
```

Jenis yang diterima: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `perf`, `style`, `ci`, `build`, `revert`.

**Judul pull request wajib memakai format ini** dan diperiksa otomatis oleh CI, karena judul itulah yang menjadi baris commit di `main` setelah squash.

### Isi pull request

Isi template yang muncul saat membuka pull request. Tulis dalam Bahasa Indonesia. Isi pull request menjadi isi commit di `main`, jadi tulislah untuk orang yang membacanya berbulan-bulan kemudian:

- **Ringkasan:** masalah apa yang diselesaikan, dan mengapa perlu.
- **Perubahan:** per file atau bagian, sebutkan apa yang berubah **dan mengapa**. Bukan sekadar daftar file.
- **Verifikasi:** perintah yang benar-benar Anda jalankan beserta hasilnya (misalnya "`npm test` hijau, 128 tes"). Untuk perubahan tampilan, sertakan screenshot di lebar 360 px dan desktop.
- **Catatan** (bila ada): batasan, keputusan yang sengaja ditunda, atau hal yang perlu diketahui orang berikutnya.

Yang **tidak boleh** ada di judul, isi pull request, maupun pesan commit:

- Baris `Co-Authored-By` selain milik anggota tim.
- Baris tanda tangan otomatis dari alat, misalnya "Generated with ...".
- Kunci API, token, atau isi `.env.local`.

CI menolak pull request yang commit atau isinya memuat baris tanda tangan otomatis semacam itu.

## 4. Cabang tertinggal atau konflik

Bila GitHub menampilkan "This branch is out-of-date" atau "This branch has conflicts", perbarui cabang dengan **merge**, bukan rebase:

```bash
git fetch origin
git merge origin/main
# selesaikan konflik bila ada, lalu:
npm run lint && npm run typecheck && npm test
git add <file yang konflik>
git commit
git push
```

Aturan saat menyelesaikan konflik:

- **Jangan pernah `git push --force`** atau `--force-with-lease`. Branch protection juga menolaknya di `main`.
- **Jangan membuang kode orang lain** yang sudah masuk ke `main` hanya agar konflik cepat hilang. Gabungkan kedua perubahan.
- Bila tidak yakin maksud kode di sisi `main`, tanyakan ke pembuatnya sebelum memutuskan.
- Jalankan ulang pemeriksaan lokal setelah konflik selesai, karena kode hasil gabungan belum pernah diuji siapa pun.

Riwayat cabang yang berisi commit merge tidak masalah: semuanya dipadatkan menjadi satu commit saat squash.

## 5. Merge ke `main`

Tombol merge baru aktif bila:

- semua pemeriksaan CI hijau, dan
- cabang sudah memuat `main` yang terbaru.

Penulis pull request boleh menekan **Squash and merge** sendiri, tanpa menunggu review. Sebelum menekan, periksa sekali lagi bahwa judul dan isi pull request sudah lengkap, karena keduanya menjadi commit permanen di `main`. Cabang dihapus otomatis setelah merge.

Tidak ada pengecualian untuk push langsung ke `main`, termasuk untuk pemilik repo.

## Clean code

Clean code bernilai 10% di penjurian, jadi pull request yang belum memenuhi aturan ini belum selesai:

- Nama variabel, fungsi, dan file menjelaskan tujuannya, tanpa singkatan yang membingungkan. Folder halaman memakai Bahasa Indonesia (`/belajar`), nama file, fungsi, dan variabel memakai Bahasa Inggris.
- Satu fungsi mengerjakan satu tugas dan ukurannya kecil.
- Tanpa duplikasi. Logika berulang dipindahkan ke satu fungsi atau hook bersama.
- Komponen hanya mengurus tampilan. Logika bisnis ada di `lib/`, akses data ada di `lib/db/`.
- TypeScript tanpa `any`. Input dari luar divalidasi dengan Zod.
- Tanpa angka atau teks ajaib. Pakai konstanta bernama.
- Setiap panggilan layanan luar menangani kegagalan dengan jelas.
- Tanpa kode mati, kode yang dikomentari, `console.log` sisa debugging, atau impor tidak terpakai.
- Komentar hanya menjelaskan alasan, bukan mengulang isi kode.
- Logika inti ditulis sebagai fungsi murni dan diberi tes Vitest.
- Kunci API hanya di environment variable server, tidak pernah diberi awalan `NEXT_PUBLIC_` dan tidak masuk repo. Perbarui `.env.example` saat menambah variabel.
- Hasil game ditentukan server (database), bukan perangkat pemain.
- Desain mobile-first, mulai dari lebar 360 px.
