import { getUnitTheme } from "@/lib/unit-theme";
import { FREE_TOPIC_FOR_NUSA } from "./practice-topics";
import type { PracticeTopicTheme } from "./practice-topic-theme";
import { TASKS_PER_SESSION } from "./practice-session";

/** Waktu di dalam cerita; langit di panggung ikut berganti agar hari terasa berjalan. */
export type StoryTime = "pagi" | "siang" | "sore" | "senja" | "malam";

export type StoryScene = {
  /** Judul adegan di bagian atas panggung. */
  title: string;
  /** Narasi singkat yang menempatkan pelajar di adegan, juga dibaca AI sebagai latar. */
  narration: string;
  /** Tokoh yang diperankan Nusa di adegan ini, tampil di papan nama. */
  role: string;
  /** Contoh aksi yang cocok ditugaskan di adegan ini, hanya untuk AI. */
  actionIdea: string;
  time: StoryTime;
  /** Titik fokus kamera: posisi x di panorama (lebar 3800 satuan). */
  focus: number;
};

/** Sudut pandang kamera di panggung cerita: adegan maupun tempat perpisahan. */
export type StoryView = Pick<StoryScene, "focus" | "time">;

/** Tempat khusus di ujung panorama tempat Nusa berpamitan saat hasil latihan tampil. */
export type StoryFarewell = StoryView & {
  title: string;
};

export const PRACTICE_STORY_IDS = [
  "kampung",
  "rumah-simbah",
  "pasar",
  "festival",
  "pantai",
] as const;
export type PracticeStoryId = (typeof PRACTICE_STORY_IDS)[number];

export type PracticeStory = {
  id: PracticeStoryId;
  title: string;
  /** Satu kalimat premis: siapa pelajar di cerita ini dan apa tujuannya. */
  premise: string;
  scenes: readonly StoryScene[];
  farewell: StoryFarewell;
};

// Setiap cerita punya tepat satu adegan per Tugas Bicara, urut dari pagi sampai malam.
const STORIES: Record<PracticeStoryId, PracticeStory> = {
  kampung: {
    id: "kampung",
    title: "Hari Pertama di Kampung",
    premise:
      "Pelajar baru pindah ke sebuah kampung dan berkenalan dengan warga sepanjang hari.",
    farewell: { title: "Saung di tepi sawah", focus: 3500, time: "senja" },
    scenes: [
      {
        title: "Gapura kampung",
        narration:
          "Pagi-pagi kamu tiba di gapura kampung. Pak RT sudah menunggu.",
        role: "Pak RT",
        actionIdea: "membalas salam pagi dan memperkenalkan nama",
        time: "pagi",
        focus: 256,
      },
      {
        title: "Warung kopi",
        narration:
          "Di warung kopi dekat pos ronda, seorang tetangga menyapamu.",
        role: "Tetangga",
        actionIdea: "menyebut asal daerah atau tempat tinggal",
        time: "siang",
        focus: 960,
      },
      {
        title: "Balai desa",
        narration:
          "Kamu mampir ke balai desa untuk mendaftar sebagai warga baru.",
        role: "Bu Kades",
        actionIdea: "menjawab pertanyaan sopan tentang diri sendiri",
        time: "siang",
        focus: 1664,
      },
      {
        title: "Teras rumah simbah",
        narration: "Sore hari, simbah di rumah sebelah melambai dari teras.",
        role: "Simbah tetangga",
        actionIdea: "menanyakan dan menjawab kabar dengan ragam halus",
        time: "sore",
        focus: 2368,
      },
      {
        title: "Lapangan desa",
        narration:
          "Matahari terbenam di lapangan. Teman barumu mengajak pulang.",
        role: "Teman sebaya",
        actionIdea: "berpamitan dan berjanji bertemu lagi",
        time: "senja",
        focus: 3008,
      },
    ],
  },
  "rumah-simbah": {
    id: "rumah-simbah",
    title: "Mudik ke Rumah Simbah",
    premise:
      "Pelajar mudik ke rumah simbah dan berkumpul dengan keluarga besar seharian.",
    farewell: {
      title: "Halaman depan, mobil siap pulang",
      focus: 3500,
      time: "malam",
    },
    scenes: [
      {
        title: "Halaman rumah",
        narration: "Kamu baru turun dari mobil. Simbah menyambut di halaman.",
        role: "Simbah",
        actionIdea: "memberi salam dan menjawab siapa saja yang ikut mudik",
        time: "pagi",
        focus: 256,
      },
      {
        title: "Ruang tamu",
        narration: "Paman mengajakmu duduk dan menanyakan keluargamu.",
        role: "Paman",
        actionIdea: "menceritakan anggota keluarga di rumah",
        time: "siang",
        focus: 960,
      },
      {
        title: "Dapur",
        narration: "Di dapur, Ibu sedang memasak dan butuh bantuanmu.",
        role: "Ibu",
        actionIdea: "menawarkan bantuan atau menjawab ajakan memasak",
        time: "siang",
        focus: 1664,
      },
      {
        title: "Teras belakang",
        narration: "Sepupumu mengajak lihat album foto keluarga di teras.",
        role: "Sepupu",
        actionIdea: "menyebut siapa orang di foto dan hubungannya",
        time: "sore",
        focus: 2368,
      },
      {
        title: "Malam pamitan",
        narration: "Malam tiba. Saatnya pamit kepada Simbah.",
        role: "Simbah",
        actionIdea: "berpamitan dan berterima kasih dengan sopan",
        time: "malam",
        focus: 3008,
      },
    ],
  },
  pasar: {
    id: "pasar",
    title: "Jajan di Pasar Pagi",
    premise:
      "Pelajar berbelanja dan jajan di pasar tradisional dari pagi sampai siang.",
    farewell: { title: "Halte depan pasar", focus: 3500, time: "sore" },
    scenes: [
      {
        title: "Gerbang pasar",
        narration:
          "Pasar sudah ramai. Teman yang mengajakmu bertanya mau beli apa.",
        role: "Teman belanja",
        actionIdea: "menyebut makanan atau bahan yang ingin dibeli",
        time: "pagi",
        focus: 256,
      },
      {
        title: "Lapak buah",
        narration: "Mbok penjual buah menawarkan dagangannya.",
        role: "Mbok penjual buah",
        actionIdea: "menanyakan harga atau memilih buah",
        time: "pagi",
        focus: 960,
      },
      {
        title: "Warung pecel",
        narration: "Perutmu lapar. Kamu duduk di warung pecel.",
        role: "Penjual pecel",
        actionIdea: "memesan makanan dan minuman dengan sopan",
        time: "siang",
        focus: 1664,
      },
      {
        title: "Makan bersama",
        narration: "Pesananmu datang. Teman di sebelahmu penasaran rasanya.",
        role: "Teman makan",
        actionIdea: "menceritakan rasa makanan",
        time: "siang",
        focus: 2368,
      },
      {
        title: "Membayar",
        narration: "Kenyang! Sekarang waktunya membayar.",
        role: "Penjual pecel",
        actionIdea: "menanyakan total harga dan berterima kasih",
        time: "sore",
        focus: 3008,
      },
    ],
  },
  festival: {
    id: "festival",
    title: "Festival Budaya Desa",
    premise:
      "Pelajar mengunjungi festival budaya desa dan mencoba berbagai kegiatan.",
    farewell: { title: "Bukit pelepasan lampion", focus: 3500, time: "malam" },
    scenes: [
      {
        title: "Gerbang festival",
        narration: "Umbul-umbul berkibar. Panitia menyambutmu di gerbang.",
        role: "Panitia",
        actionIdea: "menyapa dan menyebut tujuan datang",
        time: "sore",
        focus: 256,
      },
      {
        title: "Stan batik",
        narration: "Seorang pembatik mengajakmu mencoba mencanting.",
        role: "Pembatik",
        actionIdea: "menjawab ajakan dan bertanya tentang motif",
        time: "sore",
        focus: 960,
      },
      {
        title: "Panggung gamelan",
        narration: "Suara gamelan terdengar. Penabuh menanyakan pendapatmu.",
        role: "Penabuh gamelan",
        actionIdea: "menyampaikan pendapat atau perasaan",
        time: "senja",
        focus: 1664,
      },
      {
        title: "Stan jajanan",
        narration: "Aroma jajanan pasar menggoda. Penjual menawarkan kue.",
        role: "Penjual kue",
        actionIdea: "memilih dan memesan jajanan",
        time: "malam",
        focus: 2368,
      },
      {
        title: "Pulang bawa lampion",
        narration: "Lampion menyala. Teman barumu bertanya kesanmu.",
        role: "Teman baru",
        actionIdea: "menceritakan bagian festival yang paling disukai",
        time: "malam",
        focus: 3008,
      },
    ],
  },
  pantai: {
    id: "pantai",
    title: "Liburan ke Pantai",
    premise:
      "Nusa mengajak pelajar berlibur ke pantai, penuh kejutan dari pagi sampai senja.",
    farewell: { title: "Dermaga saat senja", focus: 3500, time: "senja" },
    scenes: [
      {
        title: "Naik angkot",
        narration:
          "Kamu naik angkot menuju pantai. Pak sopir mengajak ngobrol.",
        role: "Pak sopir",
        actionIdea: "menyebut tujuan dan menjawab obrolan ringan",
        time: "pagi",
        focus: 256,
      },
      {
        title: "Penjual kelapa muda",
        narration: "Panas terik. Ada penjual kelapa muda di bawah pohon.",
        role: "Penjual kelapa",
        actionIdea: "memesan minuman dan bertanya harga",
        time: "siang",
        focus: 960,
      },
      {
        title: "Perahu nelayan",
        narration: "Seorang nelayan baru pulang melaut dan menyapamu.",
        role: "Nelayan",
        actionIdea: "bertanya tentang ikan atau kegiatan nelayan",
        time: "siang",
        focus: 1664,
      },
      {
        title: "Main layangan",
        narration: "Angin kencang. Anak-anak mengajakmu main layangan.",
        role: "Anak kampung",
        actionIdea: "menjawab ajakan bermain",
        time: "sore",
        focus: 2368,
      },
      {
        title: "Senja di pantai",
        narration: "Matahari tenggelam. Kamu duduk menikmati senja.",
        role: "Teman liburan",
        actionIdea: "menceritakan perasaan dan kesan hari ini",
        time: "senja",
        focus: 3008,
      },
    ],
  },
};

const THEME_STORIES: Record<PracticeTopicTheme, PracticeStoryId> = {
  greeting: "kampung",
  family: "rumah-simbah",
  food: "pasar",
  pattern: "festival",
  free: "pantai",
};

export function getPracticeStory(id: PracticeStoryId): PracticeStory {
  return STORIES[id];
}

export function getTopicTheme(topic: string): PracticeTopicTheme {
  return topic === FREE_TOPIC_FOR_NUSA ? "free" : getUnitTheme(topic);
}

export function getStoryForTopic(topic: string): PracticeStory {
  return STORIES[THEME_STORIES[getTopicTheme(topic)]];
}

// Adegan untuk Tugas Bicara ke-n (mulai 1); pembuka dan tugas pertama sama-sama di adegan pertama.
export function getSceneIndex(taskNumber: number): number {
  return Math.min(Math.max(taskNumber - 1, 0), TASKS_PER_SESSION - 1);
}
