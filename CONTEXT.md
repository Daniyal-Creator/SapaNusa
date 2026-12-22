# SapaNusa

Website belajar bahasa daerah Indonesia: materi bertingkat, latihan bicara dengan AI, dan dua game multipemain. Semua aktivitas menghasilkan XP yang menentukan Level per bahasa.

## Akun

**Akun**:
Satu orang di SapaNusa, dikenali dari emailnya. Pemilik semua progres: XP, Level, Hari Beruntun, dan riwayat game.
_Avoid_: pengguna (untuk merujuk ke datanya), user

**Foto Profil**:
Gambar yang mewakili Akun: foto unggahan pemiliknya, atau avatar Nusa berbaju adat bila tidak ada unggahan. Tidak wajib diisi.
_Avoid_: avatar (untuk foto unggahan), PP

**Cara Masuk**:
Cara sebuah Akun membuktikan dirinya: kata sandi atau Google. Satu Akun bisa punya lebih dari satu Cara Masuk, dan Cara Masuk dengan email yang sama selalu menjadi milik Akun yang sama.
_Avoid_: akun Google (seolah Akun terpisah), provider, login method

## Undangan

**Undangan**:
Tautan pribadi milik satu Akun untuk mengajak orang yang belum punya Akun mendaftar ke SapaNusa. Satu Akun punya satu Undangan tetap yang boleh dibagikan berkali-kali. Tidak memberi XP.
_Avoid_: link undangan (untuk Room), referral, kode referal

**Pengundang**:
Akun yang Undangan atau Tautan Room-nya dibuka oleh seseorang sebelum orang itu menyelesaikan onboarding. Bila beberapa tautan dibuka, Pengundang adalah pemilik tautan terakhir yang dibuka dalam 7 hari sebelum onboarding selesai.
_Avoid_: referrer, pengajak

**Teman Undangan**:
Akun baru yang menyelesaikan onboarding setelah membuka Undangan atau Tautan Room, dengan Cara Masuk apa pun. Akun yang sudah selesai onboarding sebelumnya tidak pernah menjadi Teman Undangan. Hanya Pengundangnya yang bisa melihat daftar Teman Undangan.
_Avoid_: referral, Teman (itu hubungan yang disetujui dua arah)

## Pertemanan

**Teman**:
Akun lain yang terhubung dua arah dengan sebuah Akun setelah Permintaan Pertemanan diterima, atau karena salah satunya adalah Teman Undangan bagi yang lain. Gunanya terutama untuk mengirim Ajakan Main. Teman tidak bisa saling mengirim pesan pribadi. Salah satu pihak bisa menghapus pertemanan tanpa pemberitahuan ke pihak lain.
_Avoid_: friend, pengikut, Teman Undangan (itu hal lain)

**Permintaan Pertemanan**:
Ajakan dari satu Akun ke Akun lain untuk menjadi Teman, yang bisa diterima atau ditolak penerimanya.
_Avoid_: friend request, follow

**Menu Pemain**:
Pilihan tindakan terhadap Akun lain (Kunjungi Profil, Tambah Teman) yang dibuka dari nama Akun itu di Papan Peringkat, di ruang chat, atau di layar hasil game.
_Avoid_: menu klik kanan, inspect

**Profil Publik**:
Halaman sebuah Akun yang bisa dilihat Akun lain: nama panggilan, Foto Profil, asal daerah, Lencana dan XP per Bahasa Target, serta Hari Beruntun. Email dan daftar Teman Undangan tidak pernah tampil.
_Avoid_: profil (untuk halaman milik sendiri), halaman user

**Ajakan Main**:
Ajakan untuk masuk ke satu Room tertentu yang masih menunggu pemain kedua, dikirim pembuat Room ke satu atau beberapa Teman, atau ke Papan Ajakan. Ajakan Main berakhir saat Room penuh, dimulai, atau kedaluwarsa. Room Bot Latihan, Mode Latihan Solo, dan Room hasil Cari Lawan tidak bisa diajakkan.
_Avoid_: Undangan (itu ajakan mendaftar), invite

**Kartu Ajakan**:
Tampilan Ajakan Main berisi game, bahasa, jumlah pemain, Pesan Siap Pakai, dan tombol Gabung. Di setiap tempat, satu Akun dan satu Room masing-masing hanya punya satu Kartu Ajakan aktif. Siapa yang lebih dulu menekan Gabung menurut server, dialah yang masuk. Kartu yang sudah berakhir tetap terlihat dengan statusnya: Penuh, Sudah Dimulai, atau Kedaluwarsa.
_Avoid_: kartu undangan, game invitation

**Pesan Siap Pakai**:
Kalimat ajakan pendek dalam bahasa daerah yang dipilih pengirim untuk Kartu Ajakan, misalnya "Ayo dolanan bareng!". Pemain tidak bisa mengetik teks sendiri.
_Avoid_: pesan, chat

**Papan Ajakan**:
Tempat bersama untuk berbagi Kartu Ajakan: Grup Bahasa atau Papan Global. Isinya hanya Kartu Ajakan, tanpa teks bebas, dan hanya kartu terbaru yang tetap terlihat.
_Avoid_: chat, obrolan, group chat, lobby

**Papan Global**:
Papan Ajakan yang terbuka untuk semua Akun, dengan Kartu Ajakan untuk Room bahasa apa pun.
_Avoid_: global chat, obrolan global

**Grup Bahasa**:
Papan Ajakan untuk satu bahasa, misalnya Grup Jawa. Kartu di dalamnya hanya untuk Room berbahasa grup itu, dan hanya anggota yang bisa melihat isinya. Akun otomatis menjadi anggota Grup Bahasa untuk setiap Bahasa Target-nya saat bahasa itu ditambahkan. Akun boleh bergabung ke grup lain dan keluar dari grup mana pun, dan tidak dimasukkan lagi secara otomatis setelah keluar.
_Avoid_: group chat, channel

## Bahasa

**Bahasa Target**:
Bahasa daerah yang sedang dipelajari pengguna. Satu pengguna bisa punya lebih dari satu.
_Avoid_: bahasa pilihan, bahasa belajar

**Bahasa Aktif**:
Satu Bahasa Target yang sedang dibuka sebuah Akun. Materi, tema daerah, dan pilihan bahasa di halaman lain mengikutinya. Pilihan ini diingat sampai Akun menggantinya, dan Bahasa Target yang baru ditambahkan langsung menjadi Bahasa Aktif.
_Avoid_: bahasa terpilih, modul aktif, tema bahasa

**Bahasa Dikuasai**:
Bahasa daerah yang sudah dikuasai pengguna, beserta tingkat kelancarannya.
_Avoid_: bahasa ibu (tidak selalu bahasa ibu)

**Materi Lengkap**:
Bahasa yang punya Unit, Soal Ucapan, Latihan AI, dan Ruang Peran. Di MVP: Jawa dan Sunda.
_Avoid_: Mode Lengkap, full

**Kosakata Saja**:
Bahasa yang hanya tersedia di Adu Kosakata, tanpa materi dan audio.
_Avoid_: Mode Kosakata, vocab only, bahasa tambahan

**Segera Hadir**:
Bahasa yang tampil di peta tetapi belum punya materi apa pun. Bisa diketuk untuk dilihat, tetapi tidak bisa dijadikan Bahasa Target.
_Avoid_: bahasa belum lengkap, Kosakata Saja (itu bahasa yang ada di Adu Kosakata)

**Tingkat Tutur**:
Ragam bahasa menurut kesopanan lawan bicara, misalnya ngoko dan krama (Jawa), loma dan lemes (Sunda).
_Avoid_: undak-usuk, level bahasa

## Materi

**Unit**:
Kelompok materi bertema dalam satu bahasa, berisi beberapa Pelajaran dan diakhiri Tes Unit.

**Pelajaran**:
Rangkaian 8 sampai 10 Soal dalam satu Unit, dibuka dengan Penjelasan, yang memberi XP saat selesai.
_Avoid_: lesson, materi (untuk satu pelajaran)

**Penjelasan**:
Bacaan singkat di awal Pelajaran (teks penjelasan, kosakata, contoh kalimat, dan catatan budaya atau Tingkat Tutur) yang tampil sebelum Soal selama Pelajaran itu belum selesai. Pada Pelajaran Aksara isinya aturan penulisan dan contoh kata dalam aksara yang sudah terkumpul. Tidak memberi XP dan tidak ada pada Tes Unit.
_Avoid_: materi, teori, bacaan

**Soal**:
Satu pertanyaan dalam Pelajaran: pilihan ganda, susun kata, isi kalimat, atau Soal Ucapan.

**Soal Ucapan**:
Soal yang dijawab dengan membaca kalimat target, lalu dinilai dari transkrip.
_Avoid_: soal suara, soal pelafalan

**Kesempatan**:
Jumlah percobaan yang tersisa pada satu Soal Ucapan, atau untuk menirukan satu Contoh Benar (dua kali).
_Avoid_: nyawa, hati

**Tes Unit**:
Pelajaran terakhir sebuah Unit berisi soal campuran yang membuka Unit berikutnya. Hanya tercatat selesai bila skornya minimal 80%; Pelajaran lain selalu tercatat selesai.

## Aksara

**Belajar Aksara**:
Jalur belajar membaca dan menulis aksara daerah (Aksara Sunda, Aksara Jawa) untuk satu Bahasa Target, terpisah dari jalur kosakata tetapi memberi XP ke bahasa yang sama.
_Avoid_: latihan aksara, Mode Belajar Aksara

**Unit Aksara**:
Unit dalam Belajar Aksara, berisi Pelajaran Aksara dan diakhiri Tes Unit.

**Pelajaran Aksara**:
Pelajaran dalam Belajar Aksara yang memperkenalkan aksara baru atau mengulang aksara yang sudah terkumpul. Dibuka dengan Penjelasan lalu Kartu Kenalan.
_Avoid_: babak

**Kartu Kenalan**:
Satu kartu per aksara baru (bentuk, cara baca, nama tradisional) yang tampil setelah Penjelasan dan sebelum Soal, selama Pelajaran Aksara itu belum selesai.
_Avoid_: kartu intro

**Aksara Terkumpul**:
Aksara yang sudah diperkenalkan di Pelajaran Aksara yang selesai. Hanya Aksara Terkumpul yang muncul di Keyboard Aksara.
_Avoid_: koleksi (sebagai data tersendiri)

**Keyboard Aksara**:
Papan tombol di layar untuk mengetik aksara. Di dalam Soal tidak menampilkan huruf Latin.
_Avoid_: IME, papan ketik virtual

**Papan Tulis Aksara**:
Tempat coretan bebas untuk berlatih menulis tangan aksara, tanpa penilaian dan tanpa disimpan.
_Avoid_: kanvas

## Kemajuan

**XP**:
Poin yang didapat dari aktivitas belajar dan bermain, dicatat per Bahasa Target.
_Avoid_: poin, skor

**Level**:
Tingkat kemampuan pengguna dalam satu Bahasa Target, dihitung dari XP bahasa itu.
_Avoid_: rank, tingkat

**Lencana**:
Tingkat pencapaian dalam satu Bahasa Target (Tunas, Penjelajah, Pencerita, Duta, Pusaka) yang diraih saat XP bahasa itu melewati ambang tertentu. Tampil di Papan Peringkat sebagai tanda tingkat pemain. Pada saringan Semua, yang tampil adalah Lencana tertinggi dari semua Bahasa Target Akun.
_Avoid_: rank, badge, gelar

**Papan Peringkat**:
Daftar 10 Akun dengan XP terbanyak sepanjang waktu, bisa dilihat semua Akun yang sudah masuk, dan bisa disaring: Semua (jumlah XP semua Bahasa Target) atau satu bahasa. Menampilkan nama panggilan, asal daerah, Lencana, dan XP. Tiga teratas tampil dengan Foto Profil.
_Avoid_: leaderboard, klasemen

**Peringkat**:
Posisi urut sebuah Akun di Papan Peringkat. Bila XP sama, Akun yang lebih dulu mencapai XP itu berada di atas.
_Avoid_: rank, ranking, Level

**Peringkat Duel**:
Tingkat pemain di Adu Kosakata untuk bahasa Kosakata Saja, naik dari menang dan kalah, terpisah dari Level.
_Avoid_: level duel

**Hari Beruntun**:
Jumlah hari berturut-turut (menurut WIB) pengguna mendapat XP dari aktivitas apa pun, termasuk game.
_Avoid_: streak

## Game

**Room**:
Ruang tunggu untuk satu pertandingan atau sesi, dimasuki lewat Kode Room.
_Avoid_: lobby, kamar

**Kode Room**:
Kode unik 6 karakter yang mengajak pemain lain masuk ke Room.

**Tautan Room**:
Tautan yang membawa pemain langsung ke satu Room lewat Kode Room-nya. Bila dibuka orang yang belum masuk, tujuannya tetap diingat sampai ia masuk atau menyelesaikan onboarding, dan bila ia Akun baru, pembuat Room menjadi Pengundang.
_Avoid_: link undangan, Undangan (untuk Room)

**Adu Kosakata**:
Game duel 1 lawan 1 berbasis teks: yang menjawab benar paling dulu menyerang lawan.
_Avoid_: duel kosakata, cepat-tepat

**Nyawa**:
Daya tahan pemain dalam Adu Kosakata, mulai 100 dan berkurang saat terkena Serangan.
_Avoid_: HP, hati, kesempatan

**Serangan**:
Pengurangan Nyawa lawan oleh pemain yang paling dulu menjawab benar dalam satu Ronde.

**Ronde**:
Satu soal dalam Adu Kosakata, dengan batas waktu dan paling banyak satu pemenang.

**Bot Latihan**:
Lawan otomatis di Adu Kosakata untuk pemain yang bermain sendiri.

**Ruang Peran**:
Game roleplay suara antara dua pemain, dibatasi pada situasi dari satu Kartu Roleplay.
_Avoid_: roleplay, panggilan

**Kartu Roleplay**:
Situasi percakapan berisi peran A dan B, tiga Tujuan, frasa kunci, dan contoh kalimat.
_Avoid_: kartu situasi, kartu misi

**Tujuan**:
Sasaran percakapan pada Kartu Roleplay yang tercentang saat frasa kuncinya terucap.
_Avoid_: misi, goal

**Peringatan**:
Petunjuk dari sistem saat pemain diam, keluar topik, atau memakai kata kasar dalam Ruang Peran.

**Catatan Koreksi**:
Satu kesalahan yang ditemukan dari ucapan pemain selama sesi. Di Ruang Peran disimpan tanpa ditampilkan. Di Latihan Bicara dengan AI, paling banyak dua yang terpenting per jawaban langsung dibahas Nusa, dan sisanya disimpan.
_Avoid_: koreksi (untuk satu item)

**Laporan Koreksi**:
Ringkasan pribadi semua Catatan Koreksi milik seorang pemain, tampil setelah sesi Ruang Peran atau Latihan Bicara dengan AI selesai. Pada Latihan Bicara juga memuat Contoh Benar yang belum berhasil ditirukan.
_Avoid_: rapor, hasil sesi

**Penilaian Sesama**:
Bintang dan tag yang diberikan pemain kepada lawannya setelah sesi Ruang Peran.
_Avoid_: rating, ulasan

**Mode Latihan Solo**:
Ruang Peran tanpa pemain lain, dengan Nusa memerankan lawan bicara.

## Latihan AI

**Latihan Bicara dengan AI**:
Sesi berlatih dengan Nusa sebagai pembimbing: Nusa memberi Tugas Bicara, mengoreksi jawaban pelajar dengan Contoh Benar, dan memuji saat jawabannya benar. Dijalani lewat salah satu Cara Latihan.
_Avoid_: chatbot, AI chat, Teman Ngobrol / Guru Koreksi / Latihan Kartu (mode lama yang sudah dilebur)

**Cara Latihan**:
Cara pelajar menjawab Nusa dalam Latihan Bicara dengan AI: Ngobrol Suara atau Ngobrol Teks. Perilaku Nusa sama di keduanya.
_Avoid_: mode

**Ngobrol Suara**:
Cara Latihan utama: pelajar menekan dan menahan tombol untuk bicara, lalu Nusa membalas dengan suara.
_Avoid_: voice mode, panggilan

**Ngobrol Teks**:
Cara Latihan dengan mengetik jawaban.
_Avoid_: mode chat

**Tugas Bicara**:
Permintaan Nusa agar pelajar membicarakan sesuatu dalam Bahasa Target, misalnya "ceritakan sarapanmu tadi pagi". Dijawab bebas, tanpa kalimat acuan. Menyebut lawan bicara bila Tingkat Tutur ikut dinilai. Satu sesi berisi lima Tugas Bicara.
_Avoid_: soal, pertanyaan, prompt

**Topik Latihan**:
Tema yang dipilih pelajar di awal Latihan Bicara dengan AI, mengikuti tema Unit yang sudah terbuka, atau dipilihkan Nusa. Semua Tugas Bicara dalam sesi itu berada di dalam Topik Latihan ini.
_Avoid_: topik obrolan, kartu

**Contoh Benar**:
Versi benar dari jawaban pelajar yang salah, diucapkan Nusa dalam Bahasa Target lalu ditirukan pelajar. Tiruan itu dinilai dengan mencocokkan kata-katanya dengan Contoh Benar.
_Avoid_: koreksi, jawaban benar

**Salah Ucap**:
Kata yang terdengar sebagai kata lain, misalnya "enjing" terdengar "anjing". Hanya pada tingkat kata, tidak pada tingkat bunyi.
_Avoid_: salah lafal, kesalahan fonem

**Ucapan Kurang Jelas**:
Ucapan yang tidak bisa ditangkap dengan yakin (terlalu pelan, berisik, atau hampir tanpa suara). Nusa meminta pelajar mengulang dan tidak menganggapnya kesalahan.
_Avoid_: Salah Ucap

**Nusa**:
Maskot SapaNusa sekaligus persona tutor AI. Memakai baju adat sesuai Bahasa Target. Bicara dalam Bahasa Indonesia untuk penjelasan, pujian, dan obrolan di luar materi, dan dalam Bahasa Target hanya untuk Tugas Bicara, Contoh Benar, dan materi bahasa.
_Avoid_: AI, bot (untuk tutor)
