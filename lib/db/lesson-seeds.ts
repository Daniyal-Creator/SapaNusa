import type { LanguageCode } from "@/lib/languages";

export type WordSeed = readonly [word: string, meaning: string];
// Kalimat, terjemahannya, dan satu kata di kalimat yang dikosongkan untuk soal isi kalimat.
export type SentenceSeed = readonly [
  sentence: string,
  translation: string,
  blank: string,
];

export type LessonSeed = {
  // Teks berbahasa Indonesia yang tampil di Penjelasan sebelum Soal.
  explanation: string;
  // Catatan budaya atau Tingkat Tutur; boleh menyebut kata pembanding yang tidak diujikan.
  note?: string;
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
        explanation:
          "Orang Sunda memberi salam dengan kata wilujeng yang berarti selamat. Tambahkan waktunya di belakang: enjing untuk pagi, sonten untuk sore, dan wengi untuk malam. Saat menyapa orang yang lebih tua, sebut juga panggilannya, misalnya Bapa.",
        words: [
          ["Wilujeng enjing", "Selamat pagi"],
          ["Wilujeng wengi", "Selamat malam"],
        ],
        sentence: ["Wilujeng sonten Bapa", "Selamat sore Pak", "sonten"],
      },
      {
        explanation:
          "Untuk memperkenalkan diri, ucapkan nami abdi lalu sebut namamu. Abdi adalah kata saya yang sopan, cocok untuk orang yang baru dikenal. Kata punten berarti permisi dan diucapkan sebelum menyapa atau meminta sesuatu.",
        note: "Bahasa Sunda punya ragam lemes untuk orang yang dihormati dan ragam loma untuk teman akrab. Abdi termasuk lemes, sedangkan kepada teman sebaya orang biasa memakai kuring.",
        words: [
          ["Nami abdi", "Nama saya"],
          ["Punten", "Permisi"],
        ],
        sentence: ["Nami abdi Arya", "Nama saya Arya", "abdi"],
      },
      {
        explanation:
          "Kumaha damang dipakai untuk menanyakan kabar dengan sopan. Jawabannya bisa abdi sae yang berarti saya baik, lalu tutup dengan hatur nuhun sebagai ucapan terima kasih.",
        note: "Damang adalah kata lemes untuk sehat, jadi pertanyaan ini cocok untuk orang yang lebih tua. Kepada teman sebaya, cukup tanyakan kumaha kabar.",
        words: [
          ["Kumaha damang?", "Apa kabar?"],
          ["Hatur nuhun", "Terima kasih"],
        ],
        sentence: ["Abdi sae hatur nuhun", "Saya baik terima kasih", "sae"],
      },
      {
        explanation:
          "Kata ti berarti dari, jadi ti mana artinya dari mana. Untuk menjawab, sebut abdi ti lalu nama daerahmu. Bila ada yang berterima kasih, balas dengan sami-sami.",
        words: [
          ["Ti mana?", "Dari mana?"],
          ["Sami-sami", "Sama-sama"],
        ],
        sentence: ["Abdi ti Bandung", "Saya dari Bandung", "ti"],
      },
    ],
    [
      {
        explanation:
          "Dalam bahasa Sunda, ayah disebut bapa dan ibu disebut indung. Untuk menunjuk seseorang, awali dengan ieu yang berarti ini. Letakkan abdi di belakang kata benda untuk menyatakan milik, seperti bapa abdi.",
        words: [
          ["Bapa", "Ayah"],
          ["Indung", "Ibu"],
        ],
        sentence: ["Ieu bapa abdi", "Ini ayah saya", "bapa"],
      },
      {
        explanation:
          "Kakek disebut aki dan nenek disebut nini. Kata sareng berarti dan, dipakai untuk menggabungkan dua orang. Kata aya berarti ada, dan di bumi berarti di rumah.",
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
        explanation:
          "Bumi berarti rumah dan kulawarga berarti keluarga. Untuk menyebut apa yang kamu punya, pakai kata gaduh, misalnya abdi gaduh adi yang artinya saya punya adik.",
        words: [
          ["Bumi", "Rumah"],
          ["Kulawarga", "Keluarga"],
        ],
        sentence: ["Abdi gaduh adi", "Saya punya adik", "gaduh"],
      },
      {
        explanation:
          "Kakak laki-laki dipanggil akang dan kakak perempuan dipanggil teteh. Panggilan ini juga dipakai untuk orang yang sedikit lebih tua di luar keluarga. Kata ageung berarti besar, seperti dalam kulawarga abdi ageung.",
        words: [
          ["Akang", "Kakak laki-laki"],
          ["Teteh", "Kakak perempuan"],
        ],
        sentence: ["Kulawarga abdi ageung", "Keluarga saya besar", "ageung"],
      },
    ],
    [
      {
        explanation:
          "Nasi disebut sangu dan ayam disebut hayam. Untuk memuji makanan, katakan ngeunah yang berarti enak. Tambahkan pisan di belakangnya agar artinya menjadi enak sekali.",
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
        explanation:
          "Kata hayang berarti ingin dan dahar berarti makan. Di warung, tanyakan harga dengan sabaraha yang artinya berapa.",
        note: "Dahar termasuk ragam loma. Kepada orang yang dihormati pakai tuang, misalnya mangga tuang, sedangkan untuk diri sendiri dalam ragam lemes dipakai neda.",
        words: [
          ["Hayang", "Ingin"],
          ["Sabaraha?", "Berapa?"],
        ],
        sentence: ["Kuring hayang dahar", "Saya ingin makan", "dahar"],
      },
      {
        explanation:
          "Rasa manis disebut amis dan rasa asam disebut haseum. Akhiran na pada sambelna berarti nya, jadi sambelna pedas pisan artinya sambalnya pedas sekali.",
        words: [
          ["Amis", "Manis"],
          ["Haseum", "Asam"],
        ],
        sentence: ["Sambelna pedas pisan", "Sambalnya pedas sekali", "pedas"],
      },
      {
        explanation:
          "Mangga berarti silakan, jadi mangga dahar dipakai untuk menawarkan makanan kepada orang lain. Minum disebut nginum dan air disebut cai.",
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
        explanation:
          "Orang Jawa memberi salam dengan kata sugeng yang berarti selamat. Tambahkan waktunya di belakang: enjing untuk pagi, sonten untuk sore, dan dalu untuk malam. Kepada orang yang lebih tua, sebut juga panggilannya, misalnya Bapak.",
        words: [
          ["Sugeng enjing", "Selamat pagi"],
          ["Sugeng dalu", "Selamat malam"],
        ],
        sentence: ["Sugeng sonten Bapak", "Selamat sore Pak", "sonten"],
      },
      {
        explanation:
          "Untuk memperkenalkan diri, ucapkan nami kula lalu sebut namamu. Kula adalah kata saya yang sopan, cocok untuk orang yang baru dikenal. Nuwun sewu berarti permisi dan diucapkan sebelum menyapa atau meminta sesuatu.",
        note: "Bahasa Jawa punya ngoko untuk teman akrab dan krama untuk orang yang lebih tua atau belum dikenal. Kula termasuk krama, sedangkan dalam ngoko kata saya menjadi aku.",
        words: [
          ["Nami kula", "Nama saya"],
          ["Nuwun sewu", "Permisi"],
        ],
        sentence: ["Nami kula Arya", "Nama saya Arya", "kula"],
      },
      {
        explanation:
          "Pripun kabare dipakai untuk menanyakan kabar dengan sopan. Jawab dengan kula sae yang berarti saya baik, lalu tutup dengan matur nuwun sebagai ucapan terima kasih.",
        words: [
          ["Pripun kabare?", "Apa kabar?"],
          ["Matur nuwun", "Terima kasih"],
        ],
        sentence: ["Kula sae matur nuwun", "Saya baik terima kasih", "sae"],
      },
      {
        explanation:
          "Saking berarti dari dan pundi berarti mana, jadi saking pundi artinya dari mana. Jawab dengan kula saking lalu nama daerahmu. Bila ada yang berterima kasih, balas dengan sami-sami.",
        words: [
          ["Saking pundi?", "Dari mana?"],
          ["Sami-sami", "Sama-sama"],
        ],
        sentence: ["Kula saking Semarang", "Saya dari Semarang", "saking"],
      },
    ],
    [
      {
        explanation:
          "Ibu bisa disebut biyung dan adik disebut adhi. Untuk menunjuk seseorang, awali dengan iki yang berarti ini. Akhiran ku menyatakan milik, seperti bapakku yang berarti ayahku.",
        note: "Kalimat iki bapakku memakai ngoko. Saat berbicara kepada orang yang lebih tua, ucapkan menika bapak kula yang termasuk krama.",
        words: [
          ["Biyung", "Ibu"],
          ["Adhi", "Adik"],
        ],
        sentence: ["Iki bapakku", "Ini ayahku", "Iki"],
      },
      {
        explanation:
          "Simbah adalah panggilan untuk kakek atau nenek, dan kakak perempuan dipanggil mbak. Kata ana berarti ada, sedangkan ing berarti di.",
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
        explanation:
          "Rumah disebut omah dan keluarga disebut kulawarga. Untuk menyebut apa yang kamu punya, pakai kata duwe, misalnya aku duwe adhi yang artinya aku punya adik.",
        words: [
          ["Omah", "Rumah"],
          ["Kulawarga", "Keluarga"],
        ],
        sentence: ["Aku duwe adhi", "Aku punya adik", "duwe"],
      },
      {
        explanation:
          "Kakak laki-laki dipanggil mas. Kata bareng berarti bersama, misalnya saat berkegiatan dengan keluarga. Gedhe berarti besar, jadi kulawargaku gedhe artinya keluargaku besar.",
        words: [
          ["Mas", "Kakak laki-laki"],
          ["Bareng", "Bersama"],
        ],
        sentence: ["Kulawargaku gedhe", "Keluargaku besar", "gedhe"],
      },
    ],
    [
      {
        explanation:
          "Nasi disebut sega dan ikan disebut iwak. Kata iki berarti ini dan diletakkan setelah benda yang ditunjuk, seperti iwak iki yang berarti ikan ini.",
        words: [
          ["Sega", "Nasi"],
          ["Iwak", "Ikan"],
        ],
        sentence: ["Iwak iki enak", "Ikan ini enak", "iki"],
      },
      {
        explanation:
          "Kata pengin berarti ingin dan mangan berarti makan. Di warung, tanyakan harga dengan pira yang artinya berapa.",
        note: "Mangan termasuk ngoko. Kepada orang yang dihormati pakai krama inggil dhahar, misalnya monggo dhahar, sedangkan untuk diri sendiri cukup nedha.",
        words: [
          ["Pengin", "Ingin"],
          ["Pira?", "Berapa?"],
        ],
        sentence: ["Aku pengin mangan sega", "Aku ingin makan nasi", "mangan"],
      },
      {
        explanation:
          "Rasa manis disebut legi dan rasa pedas disebut pedhes. Kata banget di belakang rasa berarti sekali, seperti sambele pedhes banget yang artinya sambalnya pedas sekali.",
        words: [
          ["Legi", "Manis"],
          ["Pedhes", "Pedas"],
        ],
        sentence: ["Sambele pedhes banget", "Sambalnya pedas sekali", "banget"],
      },
      {
        explanation:
          "Monggo berarti silakan, jadi monggo mangan dipakai untuk menawarkan makanan. Minum disebut ngombe dan air disebut banyu.",
        words: [
          ["Monggo mangan", "Silakan makan"],
          ["Ngombe", "Minum"],
        ],
        sentence: ["Aku pengin ngombe banyu", "Aku ingin minum air", "banyu"],
      },
    ],
  ],
};
