import type { Room } from "@/lib/game/room";
import type { Preferences } from "@/lib/validators/preferences";
import type { PlayHistoryEntry } from "./profile";
import type { LanguageCode } from "@/lib/languages";
import type { Learner } from "./learning";
import type { VocabularyEntry } from "./vocabulary";

type LessonSeed = { title: string; description: string };
type UnitSeed = { title: string; lessons: LessonSeed[] };

// Akun demo untuk juri, dicantumkan di README.
export const DEMO_ACCOUNT = {
  email: "demo@sapanusa.id",
  password: "sapanusa123",
};

// Room yang sudah kedaluwarsa, untuk mencoba pesan "kode kedaluwarsa" di Hub Main.
export const EXPIRED_DEMO_ROOM: Room = {
  code: "USANG7",
  game: "duel",
  languageCode: "su",
  hostId: "demo-friend",
  expiresAt: 0,
};

export const DEMO_PREFERENCES: Preferences = {
  nusaOutfit: "jv",
  isCameraOffAtStart: true,
  hasMascotEffects: true,
};

// Sengaja kosong agar state kosong Riwayat main terlihat di demo.
export const DEMO_PLAY_HISTORY: PlayHistoryEntry[] = [];

export const DEMO_LEARNER: Learner = {
  id: "demo-learner",
  nickname: "Arya",
  province: "Jawa Timur",
  streakDays: 5,
  targetLanguages: [
    { code: "su", xp: 440 },
    { code: "jv", xp: 562 },
  ],
};

// Pengganti tabel lesson_progress: jumlah pelajaran selesai di tiap unit, berurutan.
export const COMPLETED_LESSONS_PER_UNIT: Record<LanguageCode, number[]> = {
  su: [5, 2, 0],
  jv: [5, 5, 2],
};

const UNIT_TEST: LessonSeed = {
  title: "Tes unit",
  description: "Lima soal campuran untuk membuka unit berikutnya.",
};

const FAMILY_UNIT: UnitSeed = {
  title: "Keluarga",
  lessons: [
    {
      title: "Anggota keluarga",
      description: "Menyebut ayah, ibu, kakak, dan adik.",
    },
    {
      title: "Memanggil orang tua",
      description: "Sapaan sopan untuk orang yang lebih tua.",
    },
    {
      title: "Di rumah",
      description: "Menceritakan siapa saja yang tinggal di rumah.",
    },
    {
      title: "Hari keluarga",
      description: "Bercerita tentang kegiatan bersama keluarga.",
    },
    UNIT_TEST,
  ],
};

const FOOD_UNIT: UnitSeed = {
  title: "Makanan",
  lessons: [
    {
      title: "Nama makanan",
      description: "Kosakata makanan dan minuman sehari-hari.",
    },
    { title: "Di warung", description: "Memesan makanan dengan sopan." },
    {
      title: "Rasa makanan",
      description: "Menyebut rasa manis, asin, dan pedas.",
    },
    { title: "Makan bersama", description: "Menawarkan dan menerima makanan." },
    UNIT_TEST,
  ],
};

export const UNIT_SEEDS: Record<LanguageCode, UnitSeed[]> = {
  su: [
    {
      title: "Salam dan Perkenalan",
      lessons: [
        {
          title: "Wilujeng enjing",
          description: "Salam pagi, siang, dan malam.",
        },
        { title: "Wawanohan", description: "Memperkenalkan nama dan asal." },
        {
          title: "Kumaha damang?",
          description: "Menanyakan kabar dengan sopan (lemes).",
        },
        {
          title: "Ti mana?",
          description: "Bertanya dan menjawab asal daerah.",
        },
        UNIT_TEST,
      ],
    },
    FAMILY_UNIT,
    FOOD_UNIT,
  ],
  jv: [
    {
      title: "Salam dan Perkenalan",
      lessons: [
        {
          title: "Sugeng enjing",
          description: "Salam pagi, siang, dan malam.",
        },
        { title: "Tepangan", description: "Memperkenalkan nama dan asal." },
        {
          title: "Pripun kabare?",
          description: "Menanyakan kabar dalam krama.",
        },
        {
          title: "Saking pundi?",
          description: "Bertanya dan menjawab asal daerah.",
        },
        UNIT_TEST,
      ],
    },
    FAMILY_UNIT,
    FOOD_UNIT,
  ],
};

export const VOCABULARY: Record<LanguageCode, VocabularyEntry[]> = {
  su: [
    { word: "imah", indonesianMeaning: "rumah" },
    { word: "cai", indonesianMeaning: "air" },
    { word: "seuneu", indonesianMeaning: "api" },
    { word: "taneuh", indonesianMeaning: "tanah" },
    { word: "leuweung", indonesianMeaning: "hutan" },
    { word: "walungan", indonesianMeaning: "sungai" },
    { word: "sakola", indonesianMeaning: "sekolah" },
    { word: "hayam", indonesianMeaning: "ayam" },
    { word: "ucing", indonesianMeaning: "kucing" },
    { word: "dahar", indonesianMeaning: "makan" },
    { word: "nginum", indonesianMeaning: "minum" },
    { word: "gedé", indonesianMeaning: "besar" },
    { word: "leutik", indonesianMeaning: "kecil" },
    { word: "tiis", indonesianMeaning: "dingin" },
    { word: "geulis", indonesianMeaning: "cantik" },
    { word: "indung", indonesianMeaning: "ibu" },
    { word: "adi", indonesianMeaning: "adik" },
    { word: "panon", indonesianMeaning: "mata" },
    { word: "irung", indonesianMeaning: "hidung" },
    { word: "leungeun", indonesianMeaning: "tangan" },
    { word: "sirah", indonesianMeaning: "kepala" },
    { word: "peuting", indonesianMeaning: "malam" },
    { word: "kamari", indonesianMeaning: "kemarin" },
    { word: "ayeuna", indonesianMeaning: "sekarang" },
  ],
  jv: [
    { word: "omah", indonesianMeaning: "rumah" },
    { word: "banyu", indonesianMeaning: "air" },
    { word: "geni", indonesianMeaning: "api" },
    { word: "lemah", indonesianMeaning: "tanah" },
    { word: "alas", indonesianMeaning: "hutan" },
    { word: "kali", indonesianMeaning: "sungai" },
    { word: "pitik", indonesianMeaning: "ayam" },
    { word: "iwak", indonesianMeaning: "ikan" },
    { word: "sega", indonesianMeaning: "nasi" },
    { word: "mangan", indonesianMeaning: "makan" },
    { word: "ngombe", indonesianMeaning: "minum" },
    { word: "turu", indonesianMeaning: "tidur" },
    { word: "adus", indonesianMeaning: "mandi" },
    { word: "mulih", indonesianMeaning: "pulang" },
    { word: "gedhe", indonesianMeaning: "besar" },
    { word: "cilik", indonesianMeaning: "kecil" },
    { word: "adhem", indonesianMeaning: "dingin" },
    { word: "ayu", indonesianMeaning: "cantik" },
    { word: "mripat", indonesianMeaning: "mata" },
    { word: "irung", indonesianMeaning: "hidung" },
    { word: "sirah", indonesianMeaning: "kepala" },
    { word: "wingi", indonesianMeaning: "kemarin" },
    { word: "saiki", indonesianMeaning: "sekarang" },
    { word: "bengi", indonesianMeaning: "malam" },
  ],
};
