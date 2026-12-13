export const UI_TEXT = {
  appName: "SapaNusa",
  nusaName: "Nusa",
  appDescription:
    "Belajar bahasa daerah Indonesia lewat materi bertingkat, latihan bicara dengan Nusa, dan game bersama pemain lain.",
  close: "Tutup",
  locked: "terkunci",
  xpProgress: (current: number, needed: number) => `${current} / ${needed} XP`,
  streak: (days: number) => `${days} hari beruntun`,
  xpReward: (xp: number) => `+${xp} XP`,
  loading: "Sebentar, lagi dimuat…",
  comingSoon: "Halaman ini lagi disiapin. Tunggu sebentar lagi, ya!",
  nav: {
    label: "Navigasi utama",
    learn: "Belajar",
    play: "Main",
    profile: "Profil",
    replayGuide: "Panduan Nusa",
  },
  error: {
    title: "Yah, ada yang error nih",
    body: "Halamannya gagal dimuat. Coba muat ulang sekali lagi, ya!",
    retry: "Coba lagi",
  },
  learn: {
    title: (languageName: string) => `Yuk Belajar Bahasa ${languageName}!`,
    languageSwitcher: "Pilih bahasa yang mau dipelajari",
    languageLevel: (languageName: string, level: number) =>
      `Bahasa ${languageName} · Level ${level}`,
    levelShort: (level: number) => `Lv ${level}`,
    progressSummary: "Progres belajarmu",
    unitLabel: (order: number, title: string) => `Unit ${order} · ${title}`,
    unitNumber: (order: number) => `Unit ${order}`,
    unitProgress: (completed: number, total: number) =>
      `${completed} dari ${total} pelajaran beres`,
    unitCompleted: "Beres!",
    unitLocked: (previousOrder: number) =>
      `Kebuka kalau Tes Unit ${previousOrder} udah beres`,
    unitsHeading: "Daftar Unit",
    lessonStatus: {
      completed: "udah selesai",
      current: "pelajaran selanjutnya",
      locked: "masih terkunci",
    },
    later: "Nanti dulu",
    startLesson: "Mulai yuk!",
    repeatLesson: "Ulangi lagi",
    understood: "Oke, sip!",
    lockedLesson:
      "Beresin pelajaran sebelumnya dulu biar pelajaran ini kebuka, ya!",
    lockedUnitTest:
      "Tes Unit bakal kebuka kalau semua pelajaran di unit ini udah beres.",
  },
  play: {
    modeLabel: "Mode Main",
    bannerTitle: "Arena Nusantara",
    bannerSubtitle: "Pilih mode mainmu!",
    modesHeading: "Pilih Mode",
    languageSwitcher: "Pilih bahasa buat main",
    xpReward: (xp: number) => `+${xp} XP`,
    duel: {
      title: "Adu Kosakata",
      body: (roundSeconds: number) =>
        `Duel 1 lawan 1 · ${roundSeconds} detik per soal`,
      detail: "Menang untuk dapat XP · Bisa lawan bot",
      action: "Buat Room",
    },
    roleplay: {
      title: "Ruang Peran",
      body: "Mainkan kartu peran bareng partner.",
      detail: "5 menit · Kamera mati saat mulai",
      action: "Cari Partner",
    },
    locked: (requiredUnits: number, languageName: string) =>
      `Beresin ${requiredUnits} Unit Bahasa ${languageName} dulu biar kebuka, ya!`,
    aiPractice: {
      title: "Latihan Bicara AI",
      body: "Ngobrol dan dapat koreksi dari Nusa.",
      detail: "Mode solo",
      action: "Mulai Latihan",
    },
    join: {
      title: "Punya kode room?",
      helper: (codeLength: number) =>
        `Masukkan ${codeLength} karakter dari teman.`,
      inputLabel: "Kode room",
      guideTrigger: "Cara pakai?",
      placeholder: "JWA4K2",
      action: "Gabung",
      submitting: "Lagi dicari…",
      guide: {
        title: "Cara pakai Kode Room",
        createHeading: "Cara bikin Kode Room",
        createSteps: [
          "Pilih Bahasa Target, terus klik “Buat Room” di Adu Kosakata atau “Buat Room buat teman” di Ruang Peran.",
          "Di Ruang Tunggu, salin Kode Room atau link undangannya lalu kirim ke temanmu.",
        ],
        joinHeading: "Cara gabung pakai Kode Room",
        joinSteps: [
          "Ketik kode 6 huruf & angka di kolom halaman Main, atau langsung buka link undangan dari teman.",
          "Kalau udah berdua di Ruang Tunggu, tinggal sama-sama klik “Aku siap!” buat mulai.",
        ],
        rules: (
          codeLength: number,
          maxPlayers: number,
          lifetimeMinutes: number,
        ) =>
          `Kodenya ${codeLength} karakter, muat sampai ${maxPlayers} pemain, dan aktif selama ${lifetimeMinutes} menit.`,
        understood: "Oke, paham!",
      },
    },
    joinErrors: {
      invalid:
        "Kode Room itu 6 huruf dan angka, contohnya JWA4K2. Coba cek lagi, ya!",
      "not-found":
        "Room dengan kode ini nggak ketemu. Coba minta kode baru ke temanmu, ya.",
      expired:
        "Yah, Room ini udah kedaluwarsa. Minta kode baru ke temanmu, yuk.",
      full: "Room ini udah penuh dua orang. Bikin Room baru aja, yuk!",
    },
  },
  tutor: {
    pageTitle: "Latihan Bicara dengan AI",
    back: "Balik ke Main",
    title: (modeName: string) => `Nusa · ${modeName}`,
    modesLabel: "Pilih mode latihan",
    modes: {
      chat: "Teman Ngobrol",
      correct: "Guru Koreksi",
      card: "Latihan Kartu",
    },
    status: {
      ready: "Siap dengerin kamu",
      listening: "Lagi dengerin kamu…",
      thinking: "Bentar, lagi mikir…",
      speaking: "Lagi ngomong",
    },
    context: (languageName: string, level: number, topic: string) =>
      `Bahasa ${languageName} · Level ${level} · topik: ${topic}`,
    contextHeading: "Topik obrolan",
    voiceToggle: "Suara balasan Nusa",
    voiceFailed:
      "Suara Nusa lagi nggak bisa diputar, tapi balasannya tetap bisa dibaca kok.",
    typing: "Nusa lagi ngetik…",
    replyFailed: "Nusa belum bisa balas nih. Coba kirim lagi, ya!",
    inputLabel: "Ketik jawabanmu",
    inputPlaceholder: "Atau ketik jawabanmu di sini…",
    send: "Kirim",
    micStart: "Ngomong",
    micStop: "Selesai & kirim",
    transcriptionFailed:
      "Ucapanmu belum kebaca jadi teks nih. Coba ulangi atau ketik aja, ya.",
    correction: {
      checking: "Lagi ngecek kalimatmu…",
      failed: "Koreksinya belum muncul buat kalimat ini.",
      none: "Keren, kalimatmu udah pas!",
      count: (count: number) => `${count} koreksi`,
      corrected: "Versi lebih pas:",
    },
    correctionsHeading: "Catatan Koreksi sesi ini",
    noCorrections: "Belum ada koreksi nih. Yuk mulai ngobrol!",
    endSession: "Udahan dulu",
    summary: {
      saving: "Lagi nyimpen sesi…",
      savingBody: "Tunggu sebentar, Nusa lagi nyatet XP kamu.",
      saveFailedTitle: "Sesi belum kesimpen nih",
      saveFailedBody: "Cek koneksimu dulu lalu coba simpan lagi, ya.",
      retry: "Simpan lagi",
      title: "Mantap, sesi beres!",
      body: (turnCount: number, correctionCount: number) =>
        `Kamu udah kirim ${turnCount} kalimat dan dapet ${correctionCount} koreksi.`,
      noTurns: "Kamu belum kirim kalimat apa pun, jadi belum dapet XP ya.",
      again: "Latihan lagi yuk",
    },
  },
  matchmaking: {
    pageTitle: "Cari partner ngobrol",
    back: "Balik ke Main",
    mapHeading: {
      idle: "Pilih wilayah bahasa",
      searching: "Lagi cari partner",
      found: "Ketemu!",
    },
    mapIntro:
      "Pilih bahasa yang mau kamu latih bareng pemain lain. Peta cuma nandain bahasa yang lagi kamu pelajari.",
    searchingIntro: (languageName: string, min: number, max: number) =>
      `Lagi nunggu pemain Bahasa ${languageName} Level ${min}–${max}.`,
    setup: {
      title: "Siap ngobrol bareng?",
      intro: "Partnernya dicariin dari bahasa dan Level yang seimbang.",
      languageLabel: "Wilayah bahasa",
      levelRange: (level: number, min: number, max: number) =>
        `Level kamu ${level} · lagi cari partner Level ${min}–${max}`,
      locked: (requiredUnits: number, languageName: string) =>
        `Beresin ${requiredUnits} Unit Bahasa ${languageName} dulu buat buka Ruang Peran, ya.`,
      micTest: "Cek mikrofon",
      micTestStart: "Tes mikrofon dulu",
      micTestStop: "Udah cukup",
      micMeter: "Volume mikrofon",
      micHint: "Coba ngomong sesuatu. Barnya bakal gerak kalau suaramu masuk.",
      camera: "Nyalain kamera",
      cameraHint: "Mati dari awal, santai aja bisa dinyalain kapan pun.",
      search: "Cari Partner Ngobrol",
      createRoom: "Buat Room buat teman",
      orJoin: "Atau gabung pakai kode dari teman",
    },
    search: {
      title: "Lagi cari partner ngobrol…",
      elapsed: "Udah nunggu",
      cancel: "Batal aja",
    },
    expand: {
      title: "Belum ada yang se-level nih",
      body: "Mau perluas pencarian ke pemain dengan selisih Level sampai 5? Partnernya bisa sedikit lebih jago atau lebih pemula.",
      keepWaiting: "Tunggu dulu",
      agree: "Boleh, gas!",
      solo: "Coba Mode Latihan Solo",
    },
    found: {
      title: "Asyik, partner ketemu!",
      you: "Kamu",
      playerMeta: (level: number, area: string) => `Lv ${level} · ${area}`,
      body: (languageName: string) =>
        `Kalian bakal pilih Kartu Roleplay Bahasa ${languageName}. Sesinya 5 menit aja dan nggak direkam kok.`,
      enterRoom: "Masuk Room",
      searchAgain: "Cari yang lain",
    },
    cards: {
      title: "Pilih Kartu Roleplay",
      intro:
        "Pilih satu situasi yang seru. Kalau pilihan kalian beda, kartunya diundi ya!",
      roles: (roleA: string, roleB: string) => `${roleA} dan ${roleB}`,
      choose: "Pilih kartu ini",
      waiting: "Lagi nunggu pilihan partnermu…",
      failed: "Pilihan kartunya belum kesimpen. Coba klik lagi, ya!",
      chosenTitle: "Kartu terpilih!",
      same: "Wah kompak, pilihan kalian sama!",
      drawn: "Pilihan kalian beda, jadi kartunya diundi nih.",
      start: "Mulai Sesi!",
    },
  },
  roleplay: {
    pageTitle: "Sesi Ruang Peran",
    soloTitle: "Mode Latihan Solo",
    context: (languageName: string, level: number) =>
      `Bahasa ${languageName} · Level ${level}`,
    timer: (minutes: number, seconds: number) =>
      `Sisa ${minutes} menit ${seconds} detik`,
    corrections: (count: number) => `${count} catatan`,
    correctionsHint:
      "Koreksi dicatet diam-diam biar obrolan tetap santai, nanti bisa dibaca di Laporan Koreksi.",
    you: "Kamu",
    role: (roleName: string) => `Peran: ${roleName}`,
    speaking: (name: string) => `${name} lagi ngomong`,
    cameraOff: "Kamera mati",
    micOff: "Mikrofon mati",
    card: {
      label: "Kartu Roleplay",
      toggle: "Buka atau tutup Kartu Roleplay",
      goalsProgress: (done: number, total: number) => `${done}/${total}`,
      goalsHeading: "Tujuan",
      goalDone: "beres",
      keyPhrasesHeading: "Frasa kunci",
      listenPhrase: (phrase: string) => `Dengerin: ${phrase}`,
      examplesHeading: "Contoh kalimat",
    },
    transcriptHeading: "Transkrip",
    connected: (partnerName: string) =>
      `Udah nyambung sama ${partnerName} · transkrip otomatis`,
    soloConnected: "Nusa lagi jadi lawan ngobrolmu",
    waitingPartner: (partnerName: string) =>
      `Lagi nunggu ${partnerName} gabung. Waktunya baru jalan kalau kalian berdua udah nyambung.`,
    callFailed:
      "Suaranya belum nyambung nih, tapi transkripnya tetap jalan jadi kalian masih bisa baca obrolannya.",
    chunkFailed: "Ucapanmu barusan belum ketangkep. Coba ulangi, ya.",
    allGoalsDone:
      "Mantap, semua Tujuan tercapai! Tutup sesi buat lihat Laporan Koreksimu.",
    warnings: {
      count: (count: number, max: number) => `Peringatan ${count} dari ${max}`,
      silence: {
        title: "Yuk, giliranmu ngomong!",
        body: (example: string) => `Coba ucapin: “${example}”`,
      },
      "off-topic": {
        title: "Balik ke topik, yuk",
        body: (example: string) =>
          `Inget situasi di kartunya, ya. Misalnya: “${example}”`,
      },
      profanity: {
        title: "Jaga ucapan, ya",
        body: () => "Jangan pakai kata kasar di Ruang Peran, ya.",
      },
      rule: "Kalau sampai 3 Peringatan, sesi berakhir tanpa XP.",
      dismiss: "Tutup pengingat",
    },
    controls: {
      micOn: "Matiin mikrofon",
      micOffLabel: "Nyalain mikrofon",
      cameraOn: "Matiin kamera",
      cameraOffLabel: "Nyalain kamera",
      end: "Selesai",
    },
    endDialog: {
      title: "Mau udahan sekarang?",
      body: "Laporan Koreksi bakal disiapin dari obrolan kalian barusan.",
      confirm: "Ya, selesai",
      keep: "Lanjut ngobrol",
    },
    finished: {
      "time-up": "Waktu habis!",
      forfeited: "Sesi berhenti karena 3 Peringatan, belum dapet XP ya.",
      ended: "Sesi beres!",
      preparing: "Lagi nyiapin Laporan Koreksi…",
      failed: "Laporannya belum siap nih. Coba lagi, ya.",
      retry: "Coba lagi",
    },
    notFoundTitle: "Sesi nggak ketemu",
  },
  profile: {
    tabsLabel: "Bagian profil",
    tabs: {
      ringkasan: "Ringkasan",
      nusa: "Nusa",
      pengaturan: "Pengaturan",
    },
    wearing: (outfitName: string) => `Nusa lagi pakai baju adat ${outfitName}`,
    languagesHeading: "Bahasa Target kamu",
    achievementsHeading: "Pencapaian",
    achievementsHint: "Bagikan lencana dan Level kamu",
    addLanguage: "Tambah bahasa dari peta",
    allLanguagesAdded:
      "Keren! Kamu udah ambil semua bahasa Materi Lengkap. Bahasa lainnya segera nyusul!",
    wardrobeHeading: "Lemari baju adat",
    wardrobeHint: "Ketuk buat ganti",
    outfits: {
      jv: { name: "Jawa", detail: "Beskap dan blangkon" },
      su: { name: "Sunda", detail: "Baju adat dan iket" },
    },
    wearOutfit: "Pakaikan baju adat",
    voiceHeading: "Suara Nusa",
    voiceHint: "Dipakai pas Nusa bacain kalimat",
    voices: {
      dewi: { name: "Dewi", detail: "Suara cewek" },
      rizky: { name: "Rizky", detail: "Suara cowok" },
    },
    chooseVoice: "Pilih suara",
    historyHeading: "Riwayat main",
    historyEmpty:
      "Belum ada riwayat main nih. Cobain Adu Kosakata atau Ruang Peran dulu, nanti muncul di sini!",
    historyAction: "Yuk ke halaman Main",
    historyGames: {
      duel: "Adu Kosakata",
      roleplay: "Ruang Peran",
      "ai-practice": "Latihan AI",
    },
    historyTitle: (gameName: string, languageName: string) =>
      `${gameName} · Bahasa ${languageName}`,
    historyResults: {
      duel_win: "Menang",
      duel_lose: "Kalah",
      roleplay: "Selesai",
      ai_practice: "Selesai",
    },
    reportsHeading: "Laporan Koreksi tersimpan",
    reportsEmpty:
      "Belum ada laporan yang disimpan. Habis main Ruang Peran, ketuk “Simpan ke profil” ya!",
    reportMeta: (languageName: string, count: number) =>
      `Bahasa ${languageName} · ${count} catatan`,
    settingsHeading: "Pengaturan",
    settings: {
      isCameraOffAtStart: {
        label: "Kamera mati pas sesi mulai",
        hint: "Santai aja, bisa dinyalain lagi kapan pun.",
      },
      hasMascotEffects: {
        label: "Suara & gerak maskot",
        hint: "Nusa bakal nyapa dan bereaksi pas kamu sentuh.",
      },
    },
    editOnboarding: "Ubah asal daerah & bahasa",
    replayGuide: "Putar ulang Panduan Nusa",
    replayGuideHint: "Nusa ajak kamu keliling fitur dashboard lagi.",
    saved: "Sip, pengaturan kesimpen!",
    saveFailed: "Pengaturannya belum kesimpen nih. Coba lagi, ya.",
    signOut: "Keluar",
  },
  report: {
    pageTitle: "Laporan Koreksi",
    heading: "Hasil Ruang Peran",
    withPartner: (partnerName: string) => `bareng ${partnerName}`,
    unknownPartner: "partner ngobrol",
    back: "Balik ke Main",
    ribbon: "Laporan Koreksi",
    language: (languageName: string) => `Bahasa ${languageName}`,
    score: "skor bicara",
    scoreLabel: (score: number) => `Skor bicara ${score} dari 100`,
    goals: (done: number, total: number) => `Tujuan ${done}/${total} tercapai`,
    corrections: (count: number) => `${count} catatan koreksi`,
    forfeited: "Sesi berakhir karena 3 Peringatan, jadi belum dapet XP ya.",
    private: "Tenang, cuma kamu yang bisa lihat laporan ini.",
    subscores: {
      vocabulary: "Kosakata",
      politeness: "Tingkat tutur",
    },
    sentencesHeading: "Kalimatmu barusan",
    noSentences: "Belum ada kalimat yang kerekam di sesi ini.",
    sentenceStatus: {
      correct: "Pas!",
      mistakes: (count: number) => `${count} koreksi`,
    },
    listen: "Dengerin",
    corrected: "Versi lebih pas:",
    becomes: "jadi",
    mistakeTypes: {
      vocabulary: "Kosakata",
      grammar: "Tata bahasa",
      politeness: "Tingkat tutur",
    },
    praise: "Udah pas dan sopan banget. Lanjutin terus!",
    rating: {
      title: (partnerName: string) =>
        `Gimana rasanya ngobrol bareng ${partnerName}?`,
      hidden: (partnerName: string) =>
        `Penilaianmu nggak bakal ditunjukin ke ${partnerName} kok.`,
      starsLabel: (partnerName: string) => `Nilai buat ${partnerName}`,
      star: (count: number) => `${count} bintang`,
      starHints: [
        "Ketuk bintang buat kasih nilai",
        "Kurang bantu",
        "Lumayan",
        "Asyik",
        "Seru banget",
        "Keren pol!",
      ],
      tagsLabel: "Kesan buat partner ngobrolmu",
      tags: {
        patient: "Sabar",
        clear: "Jelas ngomongnya",
        friendly: "Ramah",
        helpful: "Bantu koreksi",
      },
      submit: "Kirim nilai",
      submitting: "Lagi ngirim…",
      thanks: "Makasih ya! Penilaianmu udah terkirim.",
      failed: "Penilaiannya belum kekirim nih. Coba lagi, ya.",
    },
    searchAgain: "Cari partner lagi",
    save: "Simpan ke profil",
    saving: "Lagi nyimpen…",
    saved: "Sip, laporan kesimpen! Kamu bisa baca lagi di Profil.",
    saveFailed: "Laporannya belum kesimpen nih. Coba lagi, ya.",
    viewInProfile: "Lihat di Profil",
    notFoundTitle: "Laporan nggak ketemu",
    notFoundBody: "Laporan ini nggak ada atau bukan milikmu.",
  },
  room: {
    pageTitle: (code: string) => `Room ${code}`,
    heading: "Ruang Tunggu",
    codeLabel: "Kode Room",
    shareHint: "Kirim kode atau link ini ke temanmu biar langsung gabung!",
    stepsHeading: "Cara mulai main bareng",
    steps: [
      "Salin kode atau link di atas lalu kirim ke temanmu.",
      "Suruh teman masukin kode di halaman Main atau klik linknya.",
      "Kalau udah berdua di sini, sama-sama klik “Aku siap!”.",
    ],
    copyCode: "Salin kode",
    copyLink: "Salin link undangan",
    codeCopied: "Kode Room kesalin!",
    linkCopied: "Link undangan kesalin!",
    copyFailed: "Gagal nyalin otomatis. Salin kodenya manual dulu, ya.",
    playersHeading: "Pemain",
    waitingForFriend: "Lagi nunggu teman masuk…",
    ready: "Siap!",
    notReady: "Belum siap",
    you: (name: string) => `${name} (kamu)`,
    markReady: "Aku siap!",
    cancelReady: "Batal siap",
    waitingForOpponent: "Lagi nunggu lawan siap…",
    orPracticeBot: "Belum ada teman? Latihan dulu lawan bot aja!",
    playBot: "Lawan Bot Latihan",
    orPracticeSolo: "Teman belum dateng? Latihan dulu bareng Nusa, yuk!",
    practiceSolo: "Mode Latihan Solo",
    lockedTitle: "Adu Kosakata masih terkunci",
    notFoundTitle: "Room nggak ketemu",
    backToPlay: "Balik ke Main",
  },
  duel: {
    title: "Adu Kosakata",
    selfName: "Kamu",
    practiceBotName: "Bot Latihan",
    startPractice: (languageName: string) =>
      `Lawan Bot Latihan (${languageName})`,
    playerLabel: (name: string, level: number) => `${name} · Lv ${level}`,
    healthLabel: (name: string) => `Nyawa ${name}`,
    damage: (amount: number) => `-${amount}`,
    roundCounter: (round: number, total: number) =>
      `Soal ${round} dari ${total}`,
    timeLeft: "Sisa waktu",
    languageBadge: (languageName: string) => `Bahasa ${languageName}`,
    promptLabel: (languageName: string) => `Apa bahasa ${languageName}-nya`,
    indonesianName: "Indonesia",
    options: "Pilihan jawaban",
    roundStatus: {
      open: "Jawab duluan buat serang lawan!",
      locked: "Yah salah, kamu terkunci di soal ini.",
      won: (opponentName: string, damage: number) =>
        `Kena! Nyawa ${opponentName} berkurang ${damage}.`,
      lost: (opponentName: string, damage: number) =>
        `${opponentName} lebih cepat! Nyawamu berkurang ${damage}.`,
      "no-winner": "Belum ada yang benar nih. Lanjut soal berikutnya!",
    },
    result: {
      title: {
        win: "Yeay, kamu menang!",
        lose: "Yah, kamu kalah",
        draw: "Seri!",
      },
      description: {
        lose: "Cek lagi kata yang kelewat, terus tantang lagi!",
        draw: "Sama-sama jago! Main lagi yuk buat tentuin pemenangnya.",
      },
      winCheer: { jv: "Mantap tenan!", su: "Mantap pisan!" },
    },
    leave: {
      button: "Keluar dari duel",
      title: "Yakin mau keluar dari duel?",
      warning: "Kamu bakal dianggap nyerah dan nggak dapet XP, lho.",
      keepPlaying: "Lanjut main",
      confirm: "Ya, keluar",
    },
    missedWords: "Kata buat diulang lagi",
    noMissedWords: "Nggak ada kata yang salah. Jago banget!",
    playAgain: "Main lagi yuk",
    backToArena: "Balik ke Arena",
  },
  lesson: {
    pageTitle: "Pelajaran",
    lockedTitle: "Pelajaran masih terkunci",
    backToLearn: "Balik ke Belajar",
    exit: "Keluar dari pelajaran",
    explanation: {
      label: "Penjelasan",
      vocabulary: "Kosakata",
      vocabularyIntro:
        "Pada pelajaran ini kamu akan mempelajari kosakata berikut.",
      meaning: "Arti",
      sound: "Suara",
      example: "Contoh kalimat",
      note: "Catatan",
      start: "Mulai latihan",
      backToResult: "Kembali ke hasil",
      open: "Lihat Penjelasan",
      listenTo: (spokenText: string) => `Dengar ${spokenText}`,
    },
    progress: "Progres pelajaran",
    correctCounter: (count: number) => `${count} benar`,
    correctCounterLabel: (correct: number, total: number) =>
      `${correct} dari ${total} soal udah dijawab benar`,
    questionNumber: (number: number, total: number) =>
      `Soal ${number} dari ${total}`,
    typeLabel: {
      multiple_choice: "Pilihan ganda",
      arrange: "Susun kata",
      fill_blank: "Isi kalimat",
      speak: "Soal Ucapan",
    },
    instruction: {
      toIndonesian: "Pilih arti yang pas, yuk!",
      toRegional: (languageName: string) =>
        `Pilih padanannya dalam Bahasa ${languageName}`,
      arrange: (languageName: string) =>
        `Susun jadi kalimat Bahasa ${languageName}`,
      fillBlank: "Lengkapi kalimat ini, yuk!",
      speak: "Coba ucapin kalimat ini",
    },
    speaking: {
      listenSlow: "Lebih pelan",
      wordCorrect: ", benar",
      wordWrong: ", salah",
      heard: "Yang kedengeran:",
      heardNothing: "Belum ada kata yang kedengeran jelas nih.",
      micStart: "Mulai rekam",
      micStop: "Stop rekam",
      hint: {
        idle: "Ketuk mikrofon lalu bacain kalimatnya, ya",
        recording: "Lagi ngerekam… ketuk lagi kalau udah selesai",
        checking: "Lagi ngecek ucapanmu…",
      },
      score: (percent: number) => `${percent}%`,
      passed: {
        title: "Wah, mantap!",
        description: "Ucapanmu jelas banget.",
        action: "Lanjut",
      },
      retry: {
        title: "Dikit lagi!",
        description: (words: string[], chancesLeft: number) =>
          `Kata ${words.map((word) => `“${word}”`).join(", ")} belum terlalu jelas. Masih ada ${chancesLeft} kesempatan!`,
        action: "Coba lagi",
      },
      exhausted: {
        title: "Belum pas, nggak apa-apa!",
        description:
          "Kesempatan udah habis, tapi kamu tetap dapet poin usaha. Yuk lanjut!",
        action: "Lanjut",
      },
      permissionDenied:
        "Izin mikrofon masih ketutup nih. Ketuk ikon gembok di address bar browser, izinin mikrofon, lalu coba lagi ya.",
      unavailable: "Mikrofon nggak kebaca di perangkat ini.",
      checkFailed:
        "Ucapanmu belum bisa dicek nih. Tenang, kesempatanmu nggak berkurang kok.",
      retryAction: "Coba lagi",
      skip: "Lewati Soal Ucapan",
    },
    listen: "Dengerin",
    listening: "Lagi muter…",
    listenFailed: "Suaranya lagi nggak bisa diputar. Coba lagi, ya!",
    options: "Pilihan jawaban",
    answerArea: "Jawabanmu",
    answerHint: "Ketuk kata di bawah buat nyusun kalimatnya.",
    pieces: "Pilihan kata",
    blank: "kosong",
    check: "Cek jawaban",
    continue: "Lanjut",
    seeResult: "Lihat hasil",
    feedback: {
      correct: "Keren, benar!",
      wrong: "Yah, kurang tepat",
      correctAnswer: (answer: string) => `Yang benar: ${answer}`,
    },
    leave: {
      title: "Yakin mau keluar dulu?",
      warning: "Progres pelajaran yang lagi jalan bakal hilang, lho.",
      keepLearning: "Lanjut belajar",
      confirm: "Ya, keluar",
    },
    result: {
      title: "Mantap, pelajaran beres!",
      score: (correct: number, total: number) =>
        `${correct} dari ${total} soal benar`,
      xpHeading: "XP yang kamu dapet",
      completion: "Pelajaran selesai",
      perfectBonus: "Bonus nilai sempurna",
      total: "Total",
      effortSummary: (wrongCount: number, effortXp: number) =>
        `Udah termasuk +${effortXp} XP poin usaha dari ${wrongCount} soal yang masih perlu diulang.`,
      back: "Lanjut belajar",
      saving: "Lagi nyimpen hasil…",
      savingBody: "Sebentar ya, Nusa lagi nyatet XP kamu.",
      saveFailedTitle: "Hasil belum kesimpen nih",
      saveFailedBody: "Cek koneksimu dulu lalu coba simpan lagi, ya.",
      retry: "Simpan lagi",
      unitTestFailedTitle: "Belum lulus Tes Unit nih",
      unitTestFailedBody:
        "Butuh minimal 80% jawaban benar biar unit selanjutnya kebuka. Yuk coba lagi!",
      alreadyEarned: "XP pelajaran ini udah pernah kamu dapet sebelumnya.",
      correctLabel: "Benar",
      wrongLabel: "Salah",
      xpEarnedLabel: "XP babak ini",
      totalXpLabel: (languageName: string) => `Total XP Bahasa ${languageName}`,
      level: (level: number) => `Level ${level}`,
      levelProgress: (xpIntoLevel: number, xpForNextLevel: number) =>
        `${xpIntoLevel}/${xpForNextLevel} XP`,
      levelUp: (level: number) => `Naik ke Level ${level}!`,
      recapHeading: "Rekap soal",
      recapIntro:
        "Cek lagi soal mana yang udah kamu kuasai dan mana yang masih perlu diulang.",
      questionNumber: (number: number) => `Soal ${number}`,
      wrongHint: "Jawabanmu belum tepat. Soal ini masih perlu diulang, ya!",
    },
  },
  map: {
    label:
      "Peta Indonesia. Wilayah berwarna bisa dipilih untuk mendengar contoh bahasa.",
    loading: "Memuat peta…",
    failed: "Petanya gagal dimuat. Pilih bahasanya lewat menu di atas, ya.",
    legend: "Keterangan peta",
    modes: {
      full: "Materi lengkap + suara",
      vocab: "Kuis kosakata aja",
      soon: "Segera hadir",
    },
    chipsLabel: "Atau pilih dari sini:",
    selectPlaceholder: "Pilih bahasa…",
    searchLabel: "Cari provinsi atau kota",
    searchPlaceholder: "Cari provinsi atau kota…",
    searchEmpty: "Provinsi atau kota tidak ditemukan.",
    provinceTitle: (provinceName: string, languageName?: string) =>
      languageName
        ? `Bahasa ${languageName} · ${provinceName}`
        : `${provinceName} · segera hadir`,
    soundOn: "Suara peta menyala",
    soundOff: "Nyalakan suara peta",
    backToIndonesia: "Kembali ke Peta Indonesia",
    zoomHint: "Ketuk wilayah untuk zoom dan melihat kota di dalamnya.",
  },
  landing: {
    navLabel: "Navigasi beranda",
    menuOpen: "Buka menu navigasi",
    menuClose: "Tutup menu navigasi",
    nav: {
      map: "Peta Bahasa",
      about: "Kenalan",
      duel: "Adu Kosakata",
      features: "Bisa Apa Aja",
      howItWorks: "Cara Mulai",
    },
    signIn: "Masuk",
    tagline: "Belajar bahasa daerah sambil bermain",
    title: "Sapa Nusantara, mulai dari satu kata.",
    intro:
      "Belajar Bahasa Jawa dan Sunda lewat pelajaran singkat, latihan bicara dengan AI, dan dua game bersama pemain lain: Adu Kosakata dan Ruang Peran.",
    startLearning: "Mulai Belajar",
    exploreMap: "Jelajahi peta",
    nusaGreeting:
      "Halo, aku Nusa! Sentuh peta di bawah, nanti aku bacakan sapaannya.",
    mapHeading: "Peta Bahasa Nusantara",
    mapIntro:
      "Bahasa wilayah mana yang ingin kamu pelajari? Ketuk provinsinya buat zoom, lihat kota-kotanya, terus dengerin contoh sapaannya.",
    panel: {
      emptyTitle: "Mau dengar bahasa apa?",
      emptyBody:
        "Ketuk Jawa Tengah buat Bahasa Jawa, atau Jawa Barat buat Bahasa Sunda. Nanti Nusa bacain sapaannya.",
      soonBody:
        "Bahasa dari wilayah ini lagi disiapin. Sementara itu, kamu bisa mulai dari Bahasa Jawa atau Sunda dulu.",
      languageName: (name: string) => `Bahasa ${name}`,
      replay: "Putar ulang",
      slower: "Lebih pelan",
      soundMuted: "Suara peta mati. Nyalakan dan putar",
      noVoice:
        "Suaranya belum ada buat bahasa ini, jadi sapaannya ditampilin sebagai teks dulu.",
      citiesLabel: "Pilih kota:",
      registerHeading: "Dengar Tingkat Tutur (.mp3)",
      registerAudience: (audience: string) => `Untuk: ${audience}`,
      playMp3: "Putar MP3",
      stopMp3: "Hentikan",
      missingMp3: (path: string) =>
        `File audio belum diisi. Taruh rekaman di public${path}`,
      scriptLabel: (scriptName: string) => `Tulisan aksara ${scriptName}`,
      ctaFull: (name: string) => `Mulai belajar Bahasa ${name}`,
      ctaVocab: "Coba Adu Kosakata",
    },
    about: {
      heading: "Tentang SapaNusa",
      title: "Biar bahasa daerah tetap kepake di obrolan sehari-hari.",
      lead: "Indonesia punya ratusan bahasa daerah, tapi makin banyak anak muda yang jarang make. SapaNusa bikin belajar bahasa daerah kerasa dekat, sopan, dan seru kayak main game.",
      body: "Lewat Peta Bahasa Nusantara, materi lengkap buat Jawa dan Sunda, kuis kosakata buat daerah lain, plus latihan ngobrol bareng Nusa, kamu bisa mulai nyapa dengan pede.",
      nusaCaptionTitle: "Kenalan dengan Nusa",
      nusaCaptionBody:
        "Maskot sekaligus temen latihanmu. Baju adatnya ganti ngikutin bahasa yang lagi kamu pelajari.",
      highlights: [
        { value: "34", label: "Provinsi di Peta" },
        { value: "20", label: "Bahasa Daerah" },
        { value: "2", label: "Bahasa Lengkap" },
      ],
      pillars: [
        {
          title: "Tahu Kapan Harus Sopan",
          body: "Belajar ngatur cara ngomong sesuai lawan bicara, dari ngoko–krama sampai loma–lemes.",
        },
        {
          title: "Ngobrol Beneran",
          body: "Latihan langsung bareng Nusa atau temen se-Level di Ruang Peran, dan obrolannya tetap nyambung sama topik.",
        },
        {
          title: "Semua Daerah Boleh Ikut",
          body: "Kepoin sapaan dari Aceh sampai Papua sebelum milih bahasa pertamamu.",
        },
      ],
    },
    featuresHeading: "Tiga cara belajar",
    featuresSubheading: "Pilih gaya belajar yang paling kamu banget",
    featuresIntro: "Pilih yang paling pas sama kebutuhan dan kemampuanmu.",
    features: [
      {
        number: "01",
        title: "Belajar Bertingkat",
        body: "Unit pendek isinya pilihan ganda, susun kata, sama soal ngomong yang dicek per kata. Tiap pelajaran nambah XP dan naikin level.",
        cta: "Mulai Belajar",
      },
      {
        number: "02",
        title: "Kuis Kosakata",
        body: "Duel 1 lawan 1. Yang paling cepet jawab bener, dia yang nyerang nyawa lawan. Bisa juga lawan Bot Latihan.",
        cta: "Mulai Duel",
      },
      {
        number: "03",
        title: "Ruang Peran",
        body: "Pilih wilayah bahasa, cari temen ngobrol, terus mainin kartu situasi 5 menit. Di akhir kamu dapet laporan koreksi pribadi.",
        cta: "Coba Ngobrol",
      },
    ],
    howItWorksHeading: "Cara Mulainya",
    howItWorksSubheading: "Cuma empat langkah, gampang kok!",
    steps: [
      {
        title: "Daftar Akun",
        body: "Bikin akun gratis pakai email biar XP dan progres belajarmu kesimpen.",
        imageAlt: "Nusa melambai sambil memegang kartu pendaftaran",
      },
      {
        title: "Pilih Bahasa",
        body: "Dengerin contoh suaranya dan jelajahi bahasa daerah di peta.",
        imageAlt: "Nusa memegang peta dan kaca pembesar",
      },
      {
        title: "Kumpulkan XP",
        body: "Beresin pelajaran buat ngumpulin XP dan naik Level.",
        imageAlt: "Nusa membaca buku pelajaran",
      },
      {
        title: "Main Bersama",
        body: "Tantang temen se-Level lewat Adu Kosakata dan Ruang Peran.",
        imageAlt: "Nusa merayakan kemenangan sambil memegang piala",
      },
    ],
    signupTitle: "Siap menyapa Nusantara?",
    signupBody:
      "Daftar pakai email, pilih bahasa, terus beresin pelajaran pertamamu dalam 5 menit.",
    signupAction: "Daftar gratis",
    duelShowcase: {
      heading: "Adu Kosakata",
      title: "Duel kilat lawan Nusa, siapa paling cepet?",
      body: "Pilih bahasa daerahnya, jawab arti kata atau kalimat sebelum waktu 10 detik habis, terus kumpulin poin lebih banyak dari lawan. Bisa lawan Nusa, Bot Latihan, atau temen se-Level.",
      points: [
        "20 bahasa daerah, dari Aceh sampai Papua",
        "Jawab makin cepet, poin makin gede",
        "Coba dulu tanpa daftar, cuma 3 soal",
      ],
      cta: "Coba Adu Kosakata",
      videoLabel:
        "Cuplikan Adu Kosakata: memilih bahasa, lalu Nusa menang duel melawan pemain misterius",
      unmute: "Nyalakan suara video",
      mute: "Matikan suara video",
      decorativeWords: [
        { word: "Sugeng rawuh", region: "Jawa" },
        { word: "Wilujeng sumping", region: "Sunda" },
        { word: "Horas!", region: "Batak" },
        { word: "Baa kaba?", region: "Minang" },
      ],
    },
    footer: {
      exploreHeading: "Jelajahi",
      startHeading: "Mulai Belajar",
      signUp: "Daftar gratis",
      signIn: "Masuk",
      demoDuel: "Coba Adu Kosakata",
      eventLabel: "IDN International Festival 2026",
      copyright: "© 2026 SapaNusa. Hak cipta dilindungi.",
    },
    footerCredit:
      "Karya untuk Web Design & Development, IDN International Festival 2026",
  },
  demoDuel: {
    pageTitle: "Coba Adu Kosakata",
    back: "Kembali ke beranda",
    pickHeading: "Mau adu bahasa apa?",
    pickIntro:
      "Pilih satu bahasa daerah, terus lawan Nusa 3 soal. Gratis, nggak perlu daftar, dan skornya nggak disimpen.",
    languagesLabel: "Pilih bahasa daerah",
    fullBadge: "Materi lengkap",
    start: (languageName: string) => `Lawan Nusa (Bahasa ${languageName})`,
    pickFirst: "Pilih bahasanya dulu",
    roundCounter: (round: number, total: number) =>
      `Soal ${round} dari ${total}`,
    playerName: "Kamu",
    nusaName: "Nusa",
    scoreLabel: (name: string, score: number) => `Skor ${name}: ${score}`,
    promptLabel: {
      word: "Apa arti kata ini?",
      phrase: "Apa arti kalimat ini?",
    },
    options: "Pilihan jawaban",
    nusaStatus: {
      thinking: "Lagi mikir…",
      answered: "Udah jawab!",
    },
    reveal: {
      correct: "Bener! Mantap.",
      wrong: "Belum tepat. Jawaban yang bener ditandai hijau.",
      timeout: "Waktu habis! Jawaban yang bener ditandai hijau.",
    },
    nusaPicked: (isCorrect: boolean) =>
      isCorrect ? "Jawabannya bener" : "Jawabannya salah",
    result: {
      title: { win: "Kamu menang!", lose: "Nusa menang!", draw: "Seri!" },
      description: {
        win: "Keren! Sekarang tantang temen beneran, yuk.",
        lose: "Nggak apa-apa, Nusa emang jago. Coba sekali lagi?",
        draw: "Sama kuat! Main lagi buat nentuin pemenangnya.",
      },
      finalScore: (player: number, nusa: number) =>
        `Kamu ${player} : ${nusa} Nusa`,
      signUp: "Daftar buat duel sama temen",
      playAgain: "Main lagi",
      changeLanguage: "Ganti bahasa",
      notSaved: "Skor demo nggak disimpen. Daftar biar XP-mu kekumpul.",
    },
  },
  auth: {
    tabsLabel: "Masuk atau daftar",
    signInTab: "Masuk",
    signUpTab: "Daftar",
    signInTitle: "Sugeng rawuh lagi!",
    signUpTitle: "Buat akun baru",
    signInIntro: "Yuk, lanjut dari pelajaran terakhirmu.",
    signUpIntro: "Semenit lagi kamu udah bisa nyapa pakai bahasa daerah.",
    nickname: "Nama panggilan",
    nicknamePlaceholder: "Contoh: Arya",
    email: "Email",
    emailPlaceholder: "nama@email.com",
    password: "Kata sandi",
    passwordPlaceholder: "Minimal 8 karakter",
    signInAction: "Masuk",
    signUpAction: "Daftar dan pilih bahasa",
    submitting: "Bentar ya…",
    success: "Berhasil! Lagi diarahin…",
    demoHint: "Untuk juri: akun demo ada di README.",
    orDivider: "atau",
    google: {
      action: {
        "sign-in": "Masuk dengan Google",
        "sign-up": "Daftar dengan Google",
      },
      redirecting: "Membuka Google…",
      failed: "Gagal masuk lewat Google. Coba lagi atau pakai email, ya.",
    },
    successScreen: {
      "sign-in": {
        badge: "Berhasil masuk",
        title: (name?: string) => (name ? `Halo lagi, ${name}!` : "Halo lagi!"),
        body: "Nusa sudah nungguin kamu. Yuk, lanjut belajar dari pelajaran terakhirmu.",
        continue: "Lanjut belajar",
      },
      "sign-up": {
        badge: "Akun berhasil dibuat",
        title: (name?: string) =>
          name ? `Selamat datang, ${name}!` : "Selamat datang!",
        body: "Tinggal tiga langkah singkat: asal daerah, bahasa yang kamu kuasai, dan bahasa yang mau dipelajari.",
        continue: "Mulai kenalan",
      },
    },
    wrongCredentials:
      "Email atau kata sandinya salah. Coba cek lagi, atau pakai Masuk dengan Google kalau dulu daftar lewat Google.",
    emailTaken:
      "Email ini udah terdaftar. Langsung masuk aja, atau pakai Masuk dengan Google kalau dulu daftar lewat Google.",
    serviceError: "Layanan akun lagi gangguan. Coba lagi bentar, ya.",
  },
  onboarding: {
    pageTitle: "Kenalan dulu",
    stepCounter: (step: number, total: number) =>
      `Langkah ${step} dari ${total}`,
    stepNames: ["Asal daerah", "Bahasa dikuasai", "Bahasa target"],
    back: "Kembali ke langkah sebelumnya",
    next: "Lanjut",
    origin: {
      title: "Kamu berasal dari mana?",
      intro: "Asal daerah muncul di profilmu dan bantu nyariin temen ngobrol.",
      withNickname: {
        title: "Kenalan dulu, yuk!",
        intro:
          "Nama panggilan diambil dari akun Googlemu, boleh diganti. Asal daerah muncul di profilmu dan bantu nyariin temen ngobrol.",
      },
      nickname: "Nama panggilan",
      province: "Provinsi",
      provincePlaceholder: "Pilih provinsi",
      regency: "Kabupaten atau kota",
      regencyPlaceholder: "Pilih kabupaten atau kota",
      regencyLocked: "Pilih provinsi dulu",
    },
    spoken: {
      title: "Bahasa daerah apa yang sudah kamu kuasai?",
      intro:
        "Pilih semua yang kamu bisa, lalu atur tingkatnya. Boleh dilewati kalau belum ada.",
      languagesLabel: "Bahasa daerah",
      fluencyLabel: (languageName: string) =>
        `Tingkat kelancaran Bahasa ${languageName}`,
      fluency: {
        beginner: "Pemula",
        conversational: "Bisa",
        fluent: "Lancar",
      },
      noneSelected: "Belum ada yang dipilih. Nggak apa-apa!",
      knownCount: (count: number) => `Kamu menguasai ${count} bahasa`,
      // Sapaan sehari-hari yang umum dipakai penuturnya, sebagai contoh di kartu bahasa.
      greetings: {
        jv: "Piye kabare?",
        su: "Kumaha damang?",
        mad: "Ponapa kabar?",
        min: "Baa kaba?",
        btk: "Horas!",
        bug: "Aga kareba?",
        ban: "Om Swastyastu",
        bjn: "Apa habar?",
        bew: "Ape kabar?",
        ms: "Apa khabar?",
      },
      homeHint: (languageName: string) =>
        `Bahasa ${languageName} udah Nusa centangin dari asal daerahmu. Ketuk lagi kalau ternyata belum bisa.`,
      other: "Lainnya",
      otherLabel: "Nama bahasa lainnya",
      otherPlaceholder: "Contoh: Sasak",
      otherAdd: "Tambah",
      otherRemove: (languageName: string) => `Hapus Bahasa ${languageName}`,
      otherLimit: (max: number) => `Maksimal ${max} bahasa lainnya.`,
    },
    target: {
      title: "Bahasa apa yang mau kamu pelajari?",
      intro:
        "Ketuk wilayah di peta atau pilih bahasanya untuk mendengar contoh dulu.",
      zoomHint:
        "Ketuk provinsi untuk memperbesar peta dan melihat kota-kotanya. Ketuk Kembali untuk melihat seluruh peta.",
      emptyHint: "Pilih Jawa atau Sunda untuk mendengar sapaannya.",
      vocabOnly: (languageName: string) =>
        `Materi lengkap Bahasa ${languageName} segera hadir. Untuk sekarang, pilih Jawa atau Sunda dulu ya.`,
      soonProvince: (provinceName: string) =>
        `Bahasa dari ${provinceName} segera hadir. Untuk sekarang, pilih Jawa atau Sunda dulu ya.`,
      listen: "Dengar",
      listenSlow: "Lebih pelan",
      choose: (languageName: string) => `Pilih Bahasa ${languageName}`,
      saving: "Menyimpan…",
      failed: "Pilihanmu belum tersimpan. Coba sekali lagi, ya.",
    },
    mascot: {
      label: "Kata Nusa",
      stepIntros: [
        "Halo! Kamu dari mana nih?",
        "Bahasa daerah apa aja yang udah kamu bisa?",
        "Sekarang pilih bahasa yang mau kamu pelajari. Ketuk aja di peta!",
      ],
      originMissing: "Eh, provinsi sama kotanya belum dipilih tuh.",
      provinceGreetings: {
        jv: "Wah, wong Jawa! Kotanya mana?",
        su: "Wih, urang Sunda! Kotanya mana?",
        mad: "Wah, oreng Madura! Kotanya mana?",
        min: "Wah, urang awak! Kotanya mana?",
        btk: "Horas! Dari kota mana nih?",
        bug: "Wah, dari tanah Bugis! Kotanya mana?",
        ban: "Om Swastyastu! Dari kota mana nih?",
        bjn: "Wah, urang Banjar! Kotanya mana?",
        bew: "Wah, anak Betawi! Daerah mana nih?",
        ms: "Wah, orang Melayu! Kotanya mana?",
      },
      provinceFallback: (province: string) =>
        `Wah, dari ${province}! Kotanya mana?`,
      regencyPicked: (city: string) =>
        `Salam kenal, warga ${city}! Yuk, lanjut.`,
      languageAdded: (languageName: string) =>
        `Mantap, kamu bisa Bahasa ${languageName}!`,
      languagesAppreciated: (count: number, languageName: string) =>
        `Wih, udah ${count} bahasa daerah! Bahasa ${languageName} juga? Nusa kagum!`,
      hardLanguagePraised: (hardLanguage: string, otherLanguages: string) =>
        `Bahasa ${hardLanguage} itu terkenal susah, dan kamu bisa! Ditambah ${otherLanguages} juga. Hebat banget!`,
      manyLanguagesPraised: (count: number, languages: string) =>
        `${count} bahasa sekaligus: ${languages}. Kamu keren banget!`,
      allLanguagesCelebrated: (count: number) =>
        `SEMUA bahasa, ${count} sekaligus?! Kamu duta bahasa Nusantara! Nusa sampai loncat-loncat!`,
      fluencyChanged: {
        beginner: (languageName: string) =>
          `Pemula juga keren. Bahasa ${languageName} bisa diasah pelan-pelan.`,
        conversational: (languageName: string) =>
          `Sip, Bahasa ${languageName} udah lumayan!`,
        fluent: (languageName: string) =>
          `Lancar Bahasa ${languageName}? Jempol buat kamu!`,
      },
      regionUnavailable:
        "Ups, yang ini masih Nusa siapin. Coba Jawa atau Sunda dulu, ya!",
      idle: "Bingung ya? Pilih aja dulu, nanti bisa diganti kok.",
      saving: "Hmm, sebentar ya. Nusa catat dulu pilihanmu…",
      saveFailed: "Yah, gagal nyimpen. Coba ketuk lagi, ya!",
    },
    profile: {
      title: "Profil bahasamu",
      origin: "Asal daerah",
      known: "Bahasa dikuasai",
      target: "Mau belajar",
      empty: "Belum diisi",
      place: (city: string, province: string) => `${city}, ${province}`,
      languageWithFluency: (name: string, level: string) =>
        `${name} (${level})`,
      listen: "Dengarkan Nusa",
      listening: "Nusa lagi bacain…",
      listenFailed: "Suara Nusa lagi nggak bisa diputar. Coba lagi, ya.",
      speechIntro: "Ini profil bahasamu.",
      speechLine: (label: string, value: string) => `${label}: ${value}.`,
      speechOutro: "Yuk, mulai belajar!",
    },
    success: {
      title: "Pilihan bagus!",
      body: (languageName: string) =>
        `Kamu bakal belajar Bahasa ${languageName}. Pelajaran pertamanya: Salam dan Perkenalan.`,
      start: "Mulai Pelajaran Pertama",
      change: "Ganti bahasa",
    },
  },
  nusa: {
    jv: "Nusa berbaju adat Jawa. Ketuk untuk menyapa.",
    su: "Nusa berbaju adat Sunda. Ketuk untuk menyapa.",
  },
  guide: {
    dialogLabel: "Panduan interaktif dari Nusa",
    stepCounter: (current: number, total: number) =>
      `Langkah ${current} dari ${total}`,
    greetings: {
      jv: "Sugeng rawuh!",
      su: "Wilujeng sumping!",
    },
    start: "Yuk, Mulai Tur!",
    skip: "Lewati",
    back: "Sebelumnya",
    next: "Lanjut",
    finish: "Mulai Belajar Sekarang!",
    clickHereHint: "Coba klik di sini!",
    closeLabel: "Tutup panduan",
    steps: {
      intro: {
        title: (nickname: string) => `Halo, ${nickname}! Aku Nusa`,
        body: "Senang banget kamu gabung di SapaNusa! Yuk, aku temani keliling sebentar biar kamu langsung jago pakai semua fiturnya.",
      },
      "language-switcher": {
        title: "Pilih Bahasa Targetmu",
        body: "Di sini kamu bisa gonta-ganti Bahasa Target yang lagi ingin dipelajari kapan saja. Tinggal ketuk bahasanya, jalurnya langsung ikut berubah!",
      },
      "learning-path": {
        title: "Jalur Belajar & XP",
        body: "Mulai perjalananmu dari pijakan yang menyala ini! Tiap Pelajaran selesai, XP kamu naik, Level bertambah, dan Hari Beruntun tetap terjaga.",
      },
      "nav-play": {
        title: "Mampir ke Arena Main, yuk!",
        body: "Kalau mau belajar sambil main bareng teman atau latihan ngobrol, semua ada di menu Main. Coba klik tombol Main yang disorot, atau pencet Lanjut!",
      },
      "play-arena": {
        title: "Adu Kosakata, Ruang Peran & AI",
        body: "Di sini kamu bisa duel cepat di Adu Kosakata, praktik ngobrol di Ruang Peran, latihan bareng aku di Latihan Bicara dengan AI, atau masuk Room pakai Kode Room teman!",
      },
      "nav-profile": {
        title: "Terakhir, intip Profilmu!",
        body: "Mau ganti baju adat atau suaraku, cek riwayat main, dan atur preferensi? Yuk klik menu Profil yang disorot ini!",
      },
      "profile-overview": {
        title: "Rumah Progres & Lemari Nusa",
        body: "Di tab Ringkasan ada kemajuan bahasa dan Laporan Koreksi, di tab Nusa kamu bisa gonta-ganti baju adat serta suaraku, dan di Pengaturan kamu bisa putar ulang panduan ini kapan saja.",
      },
      finale: {
        title: "Sip, kamu udah siap!",
        body: "Tur singkatnya beres! Sekarang waktunya buka Pelajaran pertamamu dan kumpulkan XP bareng aku. Semangat terus, ya!",
      },
    },
  },
  catalog: {
    title: "Katalog komponen",
    intro:
      "Komponen dasar SapaNusa beserta setiap state-nya. Coba juga dengan keyboard.",
    buttonsHeading: "Tombol",
    primaryButton: "Mulai belajar",
    secondaryButton: "Nanti saja",
    disabledButton: "Belum terbuka",
    nextButton: "Berikutnya",
    searchButton: "Cari",
    ribbonsHeading: "Pita",
    largeRibbon: "Peta Bahasa",
    smallRibbon: "Unit 1 · Salam",
    chipsHeading: "Chip",
    defaultChip: "Jawa",
    selectedChip: "Sunda",
    lockedChip: "Minang",
    progressHeading: "Bar XP dan Nyawa",
    xpLabel: "XP Bahasa Sunda",
    healthLabel: "Nyawa lawan",
    cardHeading: "Kartu",
    cardTitle: "Salam dan Perkenalan",
    cardBody: "5 pelajaran · 2 selesai",
    overlaysHeading: "Dialog, sheet, dan toast",
    openModal: "Buka dialog",
    modalTitle: "Pilihan bagus!",
    modalBody: "Bahasa Sunda siap dipelajari. Mulai dari salam sehari-hari.",
    modalAction: "Mulai pelajaran pertama",
    openSheet: "Buka sheet",
    sheetTitle: "Bahasa Sunda",
    sheetBody:
      "Dituturkan di Jawa Barat dan Banten. Sapaan pagi: wilujeng enjing.",
    showToast: "Tampilkan toast",
    toastMessage: "Giliranmu bicara!",
    ornamentsHeading: "Ornamen",
    megaMendung: "Awan mega mendung",
    gunungan: "Gunungan wayang",
    tumpal: "Garis tumpal",
    kawung: "Pola kawung",
    nusaHeading: "Maskot Nusa",
    nusaIntro: "Ketuk Nusa untuk melihat reaksinya.",
    outfits: { jv: "Jawa", su: "Sunda" },
    moods: {
      idle: "Diam",
      wave: "Melambai",
      talk: "Bicara",
      happy: "Senang",
      think: "Berpikir",
      sad: "Sedih",
      bored: "Bosan",
    },
  },
  achievement: {
    shareButton: "Bagikan",
    shareBadge: "Bagikan lencana",
    shareLevel: "Bagikan Level",
    dialogTitle: "Bagikan pencapaianmu",
    formatLabel: "Ukuran gambar",
    formats: {
      story: "Story 9:16",
      square: "Persegi 1:1",
    },
    previewLabel: "Pratinjau gambar yang bakal dibagikan",
    download: "Unduh PNG",
    downloading: "Lagi bikin gambarnya…",
    downloadFailed: "Gambarnya gagal dibuat. Coba unduh sekali lagi, ya.",
    copyLink: "Salin link",
    linkCopied: "Link udah disalin!",
    copyFailed: "Gagal nyalin link. Coba lagi, ya.",
    linkPending:
      "Link bagikan lagi disiapin. Sementara ini unduh gambarnya dulu, ya!",
    languageChip: (languageName: string) => `Bahasa ${languageName}`,
    cardByline: (learnerName: string) => `Diraih oleh ${learnerName}`,
    cardFooter: "Yuk belajar bahasa daerah bareng Nusa di SapaNusa!",
    levelEmblemLabel: "LEVEL",
    unitEmblemLabel: (unitOrder: number) => `UNIT ${unitOrder}`,
    nextBadge: (xpNeeded: number, badgeName: string) =>
      `${xpNeeded} XP lagi buat dapet lencana ${badgeName}`,
    highestBadge: "Kamu udah pegang lencana tertinggi. Keren banget!",
    badgeNames: {
      tunas: "Tunas Nusa",
      penjelajah: "Penjelajah Kata",
      pencerita: "Pencerita Daerah",
      duta: "Duta Bahasa",
      pusaka: "Pusaka Nusantara",
    },
    level: {
      eyebrow: "Naik Level!",
      title: (level: number) => `Yeay, Naik ke Level ${level}!`,
      cardTitle: (level: number) => `Level ${level}`,
      body: (languageName: string) =>
        `Bahasa ${languageName} kamu makin jago aja nih.`,
    },
    badge: {
      eyebrow: "Lencana Baru!",
      title: (badgeName: string) => `Lencana ${badgeName} kebuka!`,
      body: (languageName: string) =>
        `Lencana Bahasa ${languageName} kamu naik tingkat. Pamerin, yuk!`,
    },
    unitTest: {
      eyebrow: "Lulus Tes Unit!",
      title: (unitOrder: number) => `Tes Unit ${unitOrder} lulus!`,
      cardTitle: (unitOrder: number, unitTitle: string) =>
        `Unit ${unitOrder} · ${unitTitle}`,
      body: (unitTitle: string) =>
        `Materi ${unitTitle} udah kamu kuasai. Mantap!`,
    },
  },
  aksara: {
    modeTabs: {
      label: "Pilih materi belajar",
      kosakata: "Kosakata",
      aksara: "Aksara",
    },
    groupLabels: {
      su: {
        vowel: "Swara",
        consonant: "Ngalagena",
        "vowel-sign": "Rarangkén",
        final: "Penutup",
        pasangan: "Pasangan",
        number: "Angka",
      },
      jv: {
        vowel: "Swara",
        consonant: "Nglegena",
        "vowel-sign": "Sandhangan",
        final: "Panyigeg",
        pasangan: "Pasangan",
        number: "Angka",
      },
    },
    keyboard: {
      label: (scriptName: string) => `Keyboard ${scriptName}`,
      groupTabs: "Golongan aksara",
      space: "Spasi",
      backspace: "Hapus satu aksara",
      done: "Selesai",
      collected: (count: number, total: number) =>
        `${count}/${total} aksara terkumpul`,
      keyLabel: (latin: string, name?: string) =>
        name ? `${name}, ${latin}` : latin,
    },
    board: {
      cardTitle: "Papan Tulis Aksara",
      cardBody:
        "Latihan nulis bebas pakai aksara yang udah kamu kumpulin dari pelajaran.",
      heading: (scriptName: string) => `Papan Tulis ${scriptName}`,
      hint: "Ketuk untuk mulai nulis…",
      writingArea: "Tulisanmu",
      tapToWrite: "Ketuk untuk menulis pakai keyboard aksara",
      clear: "Hapus semua",
      copy: "Salin",
      copied: "Tulisan aksara tersalin!",
      copyFailed: "Gagal menyalin. Coba salin manual, ya.",
      emptyCollection:
        "Belum ada aksara yang terkumpul. Beresin pelajaran pertama dulu, yuk!",
      expand: "Perbesar papan tulis",
    },
    explanation: {
      examples: "Contoh",
      examplesIntro: "Begini aturan tadi dipakai dalam tulisan aksara.",
      continueToIntro: "Kenalan sama aksaranya",
    },
    intro: {
      eyebrow: "Kenalan aksara baru",
      counter: (current: number, total: number) => `${current} dari ${total}`,
      readAs: "Dibaca",
      traditionalName: "Namanya",
      previous: "Sebelumnya",
      next: "Berikutnya",
      startQuestions: "Mulai latihan",
    },
    lesson: {
      pageTitle: "Pelajaran Aksara",
      typeLabel: {
        recognize: "Kenali aksara",
        pick: "Pilih aksara",
        write: "Tulis aksara",
        arrange: "Susun aksara",
      },
      instruction: {
        recognize: "Aksara ini dibaca apa?",
        pick: (latin: string) => `Mana aksara untuk "${latin}"?`,
        write: "Tulis pakai keyboard aksara",
        arrange: "Susun potongan aksara jadi kata",
      },
      meaning: (meaning: string) => `Artinya: ${meaning}`,
    },
    completion: {
      title: "Pelajaran aksara beres!",
      score: (correct: number, total: number) =>
        `Benar ${correct} dari ${total} soal`,
      newCollection: "Aksara baru masuk koleksimu",
      backToPath: "Kembali ke jalur",
      openBoard: "Coba di papan tulis",
    },
  },
} as const;
