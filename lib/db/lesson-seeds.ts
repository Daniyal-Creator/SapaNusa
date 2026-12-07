import type { LanguageCode } from "@/lib/languages";

export type WordSeed = readonly [word: string, meaning: string];
// Kalimat, terjemahannya, dan satu kata di kalimat yang dikosongkan untuk soal isi kalimat.
export type SentenceSeed = readonly [
  sentence: string,
  translation: string,
  blank: string,
];

export type LessonSeed = {
  words: readonly [WordSeed, WordSeed];
  sentence: SentenceSeed;
};

// Empat pelajaran pertama sebuah Unit. Tes unit dirangkai dari soal keempat pelajaran itu.
export type UnitContentSeed = readonly [
  LessonSeed,
  LessonSeed,
  LessonSeed,
  LessonSeed,
];

// Contoh materi tanpa pemeriksaan penutur asli. Kata dalam satu kalimat tidak boleh kembar.
export const LESSON_SEEDS: Record<LanguageCode, UnitContentSeed[]> = {
  su: [
    [
      {
        words: [
          ["Wilujeng enjing", "Selamat pagi"],
          ["Wilujeng wengi", "Selamat malam"],
        ],
        sentence: ["Wilujeng sonten Bapa", "Selamat sore Pak", "sonten"],
      },
      {
        words: [
          ["Nami abdi", "Nama saya"],
          ["Punten", "Permisi"],
        ],
        sentence: ["Nami abdi Arya", "Nama saya Arya", "abdi"],
      },
      {
        words: [
          ["Kumaha damang?", "Apa kabar?"],
          ["Hatur nuhun", "Terima kasih"],
        ],
        sentence: ["Abdi sae hatur nuhun", "Saya baik terima kasih", "sae"],
      },
      {
        words: [
          ["Ti mana?", "Dari mana?"],
          ["Sami-sami", "Sama-sama"],
        ],
        sentence: ["Abdi ti Bandung", "Saya dari Bandung", "ti"],
      },
    ],
    [
      {
        words: [
          ["Bapa", "Ayah"],
          ["Indung", "Ibu"],
        ],
        sentence: ["Ieu bapa abdi", "Ini ayah saya", "bapa"],
      },
      {
        words: [
          ["Aki", "Kakek"],
          ["Nini", "Nenek"],
        ],
        sentence: [
          "Aki sareng nini aya di bumi",
          "Kakek dan nenek ada di rumah",
          "sareng",
        ],
      },
      {
        words: [
          ["Bumi", "Rumah"],
          ["Kulawarga", "Keluarga"],
        ],
        sentence: ["Abdi gaduh adi", "Saya punya adik", "gaduh"],
      },
      {
        words: [
          ["Akang", "Kakak laki-laki"],
          ["Teteh", "Kakak perempuan"],
        ],
        sentence: ["Kulawarga abdi ageung", "Keluarga saya besar", "ageung"],
      },
    ],
    [
      {
        words: [
          ["Sangu", "Nasi"],
          ["Hayam", "Ayam"],
        ],
        sentence: [
          "Sangu ieu ngeunah pisan",
          "Nasi ini enak sekali",
          "ngeunah",
        ],
      },
      {
        words: [
          ["Hayang", "Ingin"],
          ["Sabaraha?", "Berapa?"],
        ],
        sentence: ["Kuring hayang dahar", "Saya ingin makan", "dahar"],
      },
      {
        words: [
          ["Amis", "Manis"],
          ["Haseum", "Asam"],
        ],
        sentence: ["Sambelna pedas pisan", "Sambalnya pedas sekali", "pedas"],
      },
      {
        words: [
          ["Mangga dahar", "Silakan makan"],
          ["Nginum", "Minum"],
        ],
        sentence: ["Kuring hayang nginum cai", "Saya ingin minum air", "cai"],
      },
    ],
  ],
  jv: [
    [
      {
        words: [
          ["Sugeng enjing", "Selamat pagi"],
          ["Sugeng dalu", "Selamat malam"],
        ],
        sentence: ["Sugeng sonten Bapak", "Selamat sore Pak", "sonten"],
      },
      {
        words: [
          ["Nami kula", "Nama saya"],
          ["Nuwun sewu", "Permisi"],
        ],
        sentence: ["Nami kula Arya", "Nama saya Arya", "kula"],
      },
      {
        words: [
          ["Pripun kabare?", "Apa kabar?"],
          ["Matur nuwun", "Terima kasih"],
        ],
        sentence: ["Kula sae matur nuwun", "Saya baik terima kasih", "sae"],
      },
      {
        words: [
          ["Saking pundi?", "Dari mana?"],
          ["Sami-sami", "Sama-sama"],
        ],
        sentence: ["Kula saking Semarang", "Saya dari Semarang", "saking"],
      },
    ],
    [
      {
        words: [
          ["Biyung", "Ibu"],
          ["Adhi", "Adik"],
        ],
        sentence: ["Iki bapakku", "Ini ayahku", "Iki"],
      },
      {
        words: [
          ["Simbah", "Kakek atau nenek"],
          ["Mbak", "Kakak perempuan"],
        ],
        sentence: [
          "Simbah ana ing omah",
          "Kakek atau nenek ada di rumah",
          "ana",
        ],
      },
      {
        words: [
          ["Omah", "Rumah"],
          ["Kulawarga", "Keluarga"],
        ],
        sentence: ["Aku duwe adhi", "Aku punya adik", "duwe"],
      },
      {
        words: [
          ["Mas", "Kakak laki-laki"],
          ["Bareng", "Bersama"],
        ],
        sentence: ["Kulawargaku gedhe", "Keluargaku besar", "gedhe"],
      },
    ],
    [
      {
        words: [
          ["Sega", "Nasi"],
          ["Iwak", "Ikan"],
        ],
        sentence: ["Iwak iki enak", "Ikan ini enak", "iki"],
      },
      {
        words: [
          ["Pengin", "Ingin"],
          ["Pira?", "Berapa?"],
        ],
        sentence: ["Aku pengin mangan sega", "Aku ingin makan nasi", "mangan"],
      },
      {
        words: [
          ["Legi", "Manis"],
          ["Pedhes", "Pedas"],
        ],
        sentence: ["Sambele pedhes banget", "Sambalnya pedas sekali", "banget"],
      },
      {
        words: [
          ["Monggo mangan", "Silakan makan"],
          ["Ngombe", "Minum"],
        ],
        sentence: ["Aku pengin ngombe banyu", "Aku ingin minum air", "banyu"],
      },
    ],
  ],
};
