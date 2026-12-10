export type SpeechRegisterSample = {
  id: string;
  level: string;
  audience: string;
  phrase: string;
  meaning: string;
  audioUrl: string;
};

// Contoh Tingkat Tutur dan path .mp3 statis per bahasa daerah (2–3 ragam per daerah).
export const REGIONAL_AUDIO_SAMPLES: Record<string, SpeechRegisterSample[]> = {
  jv: [
    {
      id: "jv-ngoko",
      level: "Ngoko",
      audience: "Teman sebaya",
      phrase: "Piye kabarmu? Ayo sinau bareng!",
      meaning: "Bagaimana kabarmu? Ayo belajar bareng!",
      audioUrl: "/audio/jawa/ngoko.mp3",
    },
    {
      id: "jv-krama-madya",
      level: "Krama Madya",
      audience: "Orang baru dikenal",
      phrase: "Pripun kabare? Mangga sinau sesarengan.",
      meaning: "Bagaimana kabarnya? Silakan belajar bersama.",
      audioUrl: "/audio/jawa/krama-madya.mp3",
    },
    {
      id: "jv-krama-inggil",
      level: "Krama Inggil",
      audience: "Orang lebih tua / guru",
      phrase: "Sugeng enjang, kados pundi pawartosipun?",
      meaning: "Selamat pagi, bagaimana kabarnya?",
      audioUrl: "/audio/jawa/krama-inggil.mp3",
    },
  ],
  su: [
    {
      id: "su-loma",
      level: "Loma",
      audience: "Teman sebaya",
      phrase: "Kumaha kabar? Hayu urang diajar bareng!",
      meaning: "Bagaimana kabar? Ayo kita belajar bareng!",
      audioUrl: "/audio/sunda/loma.mp3",
    },
    {
      id: "su-sedeng",
      level: "Sedeng",
      audience: "Rekan kerja / sehari-hari",
      phrase: "Punten, abdi badé diajar basa Sunda.",
      meaning: "Permisi, saya ingin belajar bahasa Sunda.",
      audioUrl: "/audio/sunda/sedeng.mp3",
    },
    {
      id: "su-lemes",
      level: "Lemes",
      audience: "Orang lebih tua / dihormati",
      phrase: "Wilujeng enjing, kumaha damang?",
      meaning: "Selamat pagi, bagaimana kabarnya?",
      audioUrl: "/audio/sunda/lemes.mp3",
    },
  ],
  ban: [
    {
      id: "ban-kepara",
      level: "Kepara",
      audience: "Teman sebaya",
      phrase: "Kenken kabare? Mai melajah bareng!",
      meaning: "Bagaimana kabarnya? Ayo belajar bareng!",
      audioUrl: "/audio/bali/kepara.mp3",
    },
    {
      id: "ban-madya",
      level: "Madya",
      audience: "Percakapan umum",
      phrase: "Tiang jagi melajah basa Bali.",
      meaning: "Saya ingin belajar bahasa Bali.",
      audioUrl: "/audio/bali/madya.mp3",
    },
    {
      id: "ban-alus",
      level: "Alus",
      audience: "Orang lebih tua / adat",
      phrase: "Om Swastiastu, punapi gatra?",
      meaning: "Salam sejahtera, bagaimana kabarnya?",
      audioUrl: "/audio/bali/alus.mp3",
    },
  ],
  bew: [
    {
      id: "bew-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Mau ke mane lu? Bareng aje yuk!",
      meaning: "Mau ke mana kamu? Bareng saja yuk!",
      audioUrl: "/audio/betawi/akrab.mp3",
    },
    {
      id: "bew-sopan",
      level: "Sopan",
      audience: "Abang / Mpok / orang tua",
      phrase: "Makasih banyak ye, Mpok, udah bantuin aye.",
      meaning: "Terima kasih banyak ya, Kak, sudah membantu saya.",
      audioUrl: "/audio/betawi/sopan.mp3",
    },
  ],
  ace: [
    {
      id: "ace-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Peue haba, rakan? Jak tameurunoe!",
      meaning: "Apa kabar, kawan? Ayo kita belajar!",
      audioUrl: "/audio/aceh/akrab.mp3",
    },
    {
      id: "ace-sopan",
      level: "Sopan",
      audience: "Orang lebih tua / tamu",
      phrase: "Saleum, peu haba droeneuh? Teurimong geunaseh.",
      meaning: "Salam, bagaimana kabar Anda? Terima kasih.",
      audioUrl: "/audio/aceh/sopan.mp3",
    },
  ],
  btk: [
    {
      id: "btk-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Horas! Boha kabarmu, dongan?",
      meaning: "Salam sejahtera! Bagaimana kabarmu, kawan?",
      audioUrl: "/audio/batak/akrab.mp3",
    },
    {
      id: "btk-sopan",
      level: "Sopan",
      audience: "Orang lebih tua / kerabat",
      phrase: "Horas, santabi! Mauliate godang.",
      meaning: "Salam sejahtera, permisi! Terima kasih banyak.",
      audioUrl: "/audio/batak/sopan.mp3",
    },
  ],
  min: [
    {
      id: "min-akrab",
      level: "Kato Mandata",
      audience: "Teman sebaya",
      phrase: "Baa kaba? Lai sehat-sehat sajo?",
      meaning: "Bagaimana kabar? Sehat-sehat saja kan?",
      audioUrl: "/audio/minang/akrab.mp3",
    },
    {
      id: "min-sopan",
      level: "Kato Mandaki",
      audience: "Orang lebih tua (Uda/Uni)",
      phrase: "Tarimo kasih banyak, Uda. Salamaik datang.",
      meaning: "Terima kasih banyak, Kak. Selamat datang.",
      audioUrl: "/audio/minang/sopan.mp3",
    },
  ],
  msy: [
    {
      id: "msy-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Ape khabar? Elok-elok saje kan?",
      meaning: "Apa kabar? Baik-baik saja kan?",
      audioUrl: "/audio/melayu/akrab.mp3",
    },
    {
      id: "msy-sopan",
      level: "Sopan",
      audience: "Tamu / orang lebih tua",
      phrase: "Jemput singgah ke rumah, terima kasih banyak.",
      meaning: "Silakan mampir ke rumah, terima kasih banyak.",
      audioUrl: "/audio/melayu/sopan.mp3",
    },
  ],
  plm: [
    {
      id: "plm-akrab",
      level: "Sari-sari",
      audience: "Teman sebaya",
      phrase: "Apo kabar, Lur? Payo belajar bareng!",
      meaning: "Apa kabar, kawan? Ayo belajar bareng!",
      audioUrl: "/audio/palembang/akrab.mp3",
    },
    {
      id: "plm-sopan",
      level: "Bebaso (Halus)",
      audience: "Orang lebih tua",
      phrase: "Ngapunten, kulo pamit rumiyin. Matur nuwun.",
      meaning: "Permisi, saya pamit dahulu. Terima kasih.",
      audioUrl: "/audio/palembang/sopan.mp3",
    },
  ],
  ljp: [
    {
      id: "ljp-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Api kabar? Sai betik-betik gawoh kan?",
      meaning: "Apa kabar? Baik-baik saja kan?",
      audioUrl: "/audio/lampung/akrab.mp3",
    },
    {
      id: "ljp-sopan",
      level: "Sopan",
      audience: "Orang lebih tua / adat",
      phrase: "Tabik pun! Terima kasih nihan.",
      meaning: "Permisi / Salam hormat! Terima kasih banyak.",
      audioUrl: "/audio/lampung/sopan.mp3",
    },
  ],
  sas: [
    {
      id: "sas-akrab",
      level: "Jamaq (Akrab)",
      audience: "Teman sebaya",
      phrase: "Berembe kabar? Mbe laeq side?",
      meaning: "Bagaimana kabar? Dari mana saja kamu?",
      audioUrl: "/audio/sasak/akrab.mp3",
    },
    {
      id: "sas-sopan",
      level: "Alus (Sopan)",
      audience: "Orang lebih tua / tamu",
      phrase: "Tiang matur tampiasih, Semeton.",
      meaning: "Saya mengucapkan terima kasih, Saudara.",
      audioUrl: "/audio/sasak/sopan.mp3",
    },
  ],
  ntt: [
    {
      id: "ntt-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Beta pung kabar bae-bae saja, lu bagaimana?",
      meaning: "Kabar saya baik-baik saja, kamu bagaimana?",
      audioUrl: "/audio/kupang/akrab.mp3",
    },
    {
      id: "ntt-sopan",
      level: "Sopan",
      audience: "Orang lebih tua / tamu",
      phrase: "Selamat pagi, terima kasih banyak sudah datang.",
      meaning: "Selamat pagi, terima kasih banyak sudah datang.",
      audioUrl: "/audio/kupang/sopan.mp3",
    },
  ],
  dyk: [
    {
      id: "dyk-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Narai kabar? Bahalap ih.",
      meaning: "Apa kabar? Baik-baik saja.",
      audioUrl: "/audio/dayak/akrab.mp3",
    },
    {
      id: "dyk-sopan",
      level: "Adat / Hormat",
      audience: "Tamu / sesepuh",
      phrase: "Adil Ka' Talino, Bacuramin Ka' Saruga!",
      meaning: "Adil kepada sesama, bercermin ke surga!",
      audioUrl: "/audio/dayak/sopan.mp3",
    },
  ],
  bjn: [
    {
      id: "bjn-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Kayapa habar ikam? Sehat haja kah?",
      meaning: "Bagaimana kabarmu? Sehat saja kan?",
      audioUrl: "/audio/banjar/akrab.mp3",
    },
    {
      id: "bjn-sopan",
      level: "Sopan",
      audience: "Orang lebih tua (Pian)",
      phrase: "Kayapa habar, Pian? Mudahan sehat tarus.",
      meaning: "Bagaimana kabar Anda? Semoga sehat selalu.",
      audioUrl: "/audio/banjar/sopan.mp3",
    },
  ],
  kty: [
    {
      id: "kty-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Apa habar, Wal? Ayo belajar bareng!",
      meaning: "Apa kabar, kawan? Ayo belajar bareng!",
      audioUrl: "/audio/kutai/akrab.mp3",
    },
    {
      id: "kty-sopan",
      level: "Sopan",
      audience: "Tamu / orang lebih tua",
      phrase: "Selamat datang di Bumi Etam, makasih banyak.",
      meaning: "Selamat datang di Kalimantan Timur, terima kasih banyak.",
      audioUrl: "/audio/kutai/sopan.mp3",
    },
  ],
  bug: [
    {
      id: "bug-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Aga kareba? Madeceng muga.",
      meaning: "Apa kabar? Semoga baik-baik saja.",
      audioUrl: "/audio/bugis/akrab.mp3",
    },
    {
      id: "bug-sopan",
      level: "Sopan",
      audience: "Orang lebih tua (Daeng)",
      phrase: "Tabe', aga kareba, Daeng? Kurru sumange.",
      meaning: "Permisi, apa kabar, Kak? Terima kasih / salam hormat.",
      audioUrl: "/audio/bugis/sopan.mp3",
    },
  ],
  mnd: [
    {
      id: "mnd-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Apa kabar, Ngana? Torang samua basudara!",
      meaning: "Apa kabar kamu? Kita semua bersaudara!",
      audioUrl: "/audio/manado/akrab.mp3",
    },
    {
      id: "mnd-sopan",
      level: "Sopan",
      audience: "Orang lebih tua",
      phrase: "Tabea, makase banyak so datang.",
      meaning: "Permisi, terima kasih banyak sudah datang.",
      audioUrl: "/audio/manado/sopan.mp3",
    },
  ],
  kai: [
    {
      id: "kai-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Nuba kareba? Belonya komiu?",
      meaning: "Bagaimana kabar? Baik-baik saja kamu?",
      audioUrl: "/audio/kaili/akrab.mp3",
    },
    {
      id: "kai-sopan",
      level: "Sopan",
      audience: "Orang lebih tua / tamu",
      phrase: "Tabea! Tarima kasi banya.",
      meaning: "Permisi / Salam hormat! Terima kasih banyak.",
      audioUrl: "/audio/kaili/sopan.mp3",
    },
  ],
  amb: [
    {
      id: "amb-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Ale rasa beta rasa, apa kabar?",
      meaning: "Apa yang kau rasa aku pun rasa, apa kabar?",
      audioUrl: "/audio/ambon/akrab.mp3",
    },
    {
      id: "amb-sopan",
      level: "Sopan",
      audience: "Orang lebih tua / tamu",
      phrase: "Dangke banya, katong samua basudara.",
      meaning: "Terima kasih banyak, kita semua bersaudara.",
      audioUrl: "/audio/ambon/sopan.mp3",
    },
  ],
  pap: [
    {
      id: "pap-akrab",
      level: "Akrab",
      audience: "Teman sebaya",
      phrase: "Sa pu kabar baik, ko bagaimana?",
      meaning: "Kabar saya baik, kamu bagaimana?",
      audioUrl: "/audio/papua/akrab.mp3",
    },
    {
      id: "pap-sopan",
      level: "Sopan",
      audience: "Pace / Mace / tamu",
      phrase: "Pace, Mace, selamat datang di Tanah Papua!",
      meaning: "Bapak, Ibu, selamat datang di Tanah Papua!",
      audioUrl: "/audio/papua/sopan.mp3",
    },
  ],
};

export function findRegionalAudioSamples(
  languageCode: string,
): SpeechRegisterSample[] {
  return REGIONAL_AUDIO_SAMPLES[languageCode] ?? [];
}
