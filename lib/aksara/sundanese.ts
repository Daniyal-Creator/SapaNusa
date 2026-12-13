import {
  attachedKeys,
  digitKeys,
  standaloneKeys,
  syllable,
} from "./key-builders";
import type { AksaraScript } from "./types";

const SUNDANESE_ZERO = 0x1bb0;

const VOWELS = standaloneKeys("vowel", [
  { id: "su-a", insert: "ᮃ", latin: "a" },
  { id: "su-i", insert: "ᮄ", latin: "i" },
  { id: "su-u", insert: "ᮅ", latin: "u" },
  { id: "su-ee", insert: "ᮆ", latin: "é" },
  { id: "su-o", insert: "ᮇ", latin: "o" },
  { id: "su-e", insert: "ᮈ", latin: "e" },
  { id: "su-eu", insert: "ᮉ", latin: "eu" },
]);

const CONSONANTS = standaloneKeys("consonant", [
  { id: "su-ka", insert: "ᮊ", latin: "ka" },
  { id: "su-ga", insert: "ᮌ", latin: "ga" },
  { id: "su-nga", insert: "ᮍ", latin: "nga" },
  { id: "su-ca", insert: "ᮎ", latin: "ca" },
  { id: "su-ja", insert: "ᮏ", latin: "ja" },
  { id: "su-nya", insert: "ᮑ", latin: "nya" },
  { id: "su-ta", insert: "ᮒ", latin: "ta" },
  { id: "su-da", insert: "ᮓ", latin: "da" },
  { id: "su-na", insert: "ᮔ", latin: "na" },
  { id: "su-pa", insert: "ᮕ", latin: "pa" },
  { id: "su-ba", insert: "ᮘ", latin: "ba" },
  { id: "su-ma", insert: "ᮙ", latin: "ma" },
  { id: "su-ya", insert: "ᮚ", latin: "ya" },
  { id: "su-ra", insert: "ᮛ", latin: "ra" },
  { id: "su-la", insert: "ᮜ", latin: "la" },
  { id: "su-wa", insert: "ᮝ", latin: "wa" },
  { id: "su-sa", insert: "ᮞ", latin: "sa" },
  { id: "su-ha", insert: "ᮠ", latin: "ha" },
]);

const VOWEL_SIGNS = attachedKeys("vowel-sign", [
  { id: "su-panghulu", insert: "ᮤ", latin: "-i", name: "panghulu" },
  { id: "su-panyuku", insert: "ᮥ", latin: "-u", name: "panyuku" },
  { id: "su-paneleng", insert: "ᮦ", latin: "-é", name: "panéléng" },
  { id: "su-panolong", insert: "ᮧ", latin: "-o", name: "panolong" },
  { id: "su-pamepet", insert: "ᮨ", latin: "-e", name: "pamepet" },
  { id: "su-paneuleung", insert: "ᮩ", latin: "-eu", name: "paneuleung" },
]);

const FINALS = attachedKeys("final", [
  { id: "su-panyecek", insert: "ᮀ", latin: "-ng", name: "panyecek" },
  { id: "su-panglayar", insert: "ᮁ", latin: "-r", name: "panglayar" },
  { id: "su-pangwisad", insert: "ᮂ", latin: "-h", name: "pangwisad" },
  { id: "su-pamaeh", insert: "᮪", latin: "mati", name: "pamaéh" },
  { id: "su-pamingkal", insert: "ᮡ", latin: "-y-", name: "pamingkal" },
  { id: "su-panyakra", insert: "ᮢ", latin: "-r-", name: "panyakra" },
  { id: "su-panyiku", insert: "ᮣ", latin: "-l-", name: "panyiku" },
]);

const NUMBERS = digitKeys("su-digit", SUNDANESE_ZERO);

export const SUNDANESE_SCRIPT: AksaraScript = {
  languageCode: "su",
  name: "Aksara Sunda",
  keys: [...VOWELS, ...CONSONANTS, ...VOWEL_SIGNS, ...FINALS, ...NUMBERS],
  keyboardGroups: ["vowel", "consonant", "vowel-sign", "final", "number"],
  units: [
    {
      title: "Aksara Swara",
      lessons: [
        {
          title: "a, i, u",
          description: "Kenalan sama tiga aksara vokal pertama.",
          explanation: {
            text: "Aksara swara adalah aksara vokal yang ditulis berdiri sendiri. Aksara ini dipakai untuk bunyi vokal yang tidak menempel pada konsonan, misalnya di awal kata. Di pelajaran ini kamu kenalan dengan a, i, dan u.",
            examples: [
              {
                latin: "iu",
                meaning: "ini",
                syllables: [syllable("su-i"), syllable("su-u")],
              },
              {
                latin: "ua",
                meaning: "kakak dari ayah atau ibu",
                syllables: [syllable("su-u"), syllable("su-a")],
              },
            ],
            note: "Aksara Sunda Baku yang dipakai sekarang ditetapkan Pemerintah Provinsi Jawa Barat pada akhir 1990-an, dengan bentuk yang diambil dari aksara Sunda kuno.",
          },
          newKeyIds: ["su-a", "su-i", "su-u"],
          words: [],
        },
        {
          title: "é dan o",
          description: "Dua aksara vokal berikutnya.",
          explanation: {
            text: "Vokal é dibaca seperti e pada kata méja, sedangkan o dibaca seperti pada kata roti. Keduanya punya aksara swara sendiri. Perhatikan bentuknya baik-baik karena mirip dengan aksara swara lain.",
            examples: [
              {
                latin: "é",
                meaning: "vokal é, seperti pada kata méja",
                syllables: [syllable("su-ee")],
              },
              {
                latin: "o",
                meaning: "vokal o, seperti pada kata roti",
                syllables: [syllable("su-o")],
              },
            ],
          },
          newKeyIds: ["su-ee", "su-o"],
          words: [],
        },
        {
          title: "e dan eu",
          description: "Vokal khas Sunda yang nggak ada di bahasa Indonesia.",
          explanation: {
            text: "Bahasa Sunda punya dua vokal yang jarang ada di bahasa lain: e dan eu. Bunyi e seperti e pada kata emas, sedangkan eu diucapkan dengan mulut seperti e tetapi lidah lebih ke belakang. Masing-masing punya aksara swara sendiri.",
            examples: [
              {
                latin: "e",
                meaning: "vokal e, seperti pada kata emas",
                syllables: [syllable("su-e")],
              },
              {
                latin: "eu",
                meaning: "vokal eu, seperti pada kata beurit (tikus)",
                syllables: [syllable("su-eu")],
              },
            ],
          },
          newKeyIds: ["su-e", "su-eu"],
          words: [],
        },
        {
          title: "Ulang swara",
          description: "Latihan ketujuh aksara swara.",
          explanation: {
            text: "Sekarang kamu sudah kenal ketujuh aksara swara: a, é, i, o, u, e, dan eu. Di pelajaran ini kamu mengulang semuanya sebelum Tes Unit. Ingat, aksara swara hanya dipakai untuk vokal yang berdiri sendiri.",
            examples: [
              {
                latin: "iu",
                meaning: "ini",
                syllables: [syllable("su-i"), syllable("su-u")],
              },
              {
                latin: "ua",
                meaning: "kakak dari ayah atau ibu",
                syllables: [syllable("su-u"), syllable("su-a")],
              },
            ],
          },
          newKeyIds: [],
          words: [],
        },
        {
          title: "Tes unit",
          description: "Soal campuran untuk membuka unit berikutnya.",
          newKeyIds: [],
          words: [],
        },
      ],
    },
    {
      title: "Aksara Ngalagena",
      lessons: [
        {
          title: "ka sampai nya",
          description: "Enam aksara ngalagena pertama.",
          explanation: {
            text: "Aksara ngalagena adalah aksara konsonan, dan setiap aksara dibaca dengan vokal a. Aksara Sunda punya delapan belas aksara ngalagena dasar. Di pelajaran ini kamu kenalan dengan ka, ga, nga, ca, ja, dan nya.",
            examples: [
              {
                latin: "kaca",
                meaning: "kaca",
                syllables: [syllable("su-ka"), syllable("su-ca")],
              },
              {
                latin: "jaga",
                meaning: "nanti",
                syllables: [syllable("su-ja"), syllable("su-ga")],
              },
            ],
          },
          newKeyIds: ["su-ka", "su-ga", "su-nga", "su-ca", "su-ja", "su-nya"],
          words: [
            {
              latin: "kaca",
              meaning: "kaca",
              syllables: [syllable("su-ka"), syllable("su-ca")],
            },
            {
              latin: "jaga",
              meaning: "nanti",
              syllables: [syllable("su-ja"), syllable("su-ga")],
            },
          ],
        },
        {
          title: "ta sampai ma",
          description: "Enam aksara ngalagena berikutnya.",
          explanation: {
            text: "Enam aksara berikutnya adalah ta, da, na, pa, ba, dan ma. Semuanya tetap dibaca dengan vokal a. Dua aksara ngalagena yang ditulis berurutan langsung membentuk kata, misalnya ma dan ca menjadi maca.",
            examples: [
              {
                latin: "maca",
                meaning: "membaca",
                syllables: [syllable("su-ma"), syllable("su-ca")],
              },
              {
                latin: "dada",
                meaning: "dada",
                syllables: [syllable("su-da"), syllable("su-da")],
              },
            ],
          },
          newKeyIds: ["su-ta", "su-da", "su-na", "su-pa", "su-ba", "su-ma"],
          words: [
            {
              latin: "maca",
              meaning: "membaca",
              syllables: [syllable("su-ma"), syllable("su-ca")],
            },
          ],
        },
        {
          title: "ya sampai ha",
          description: "Enam aksara ngalagena terakhir.",
          explanation: {
            text: "Enam aksara ngalagena terakhir adalah ya, ra, la, wa, sa, dan ha. Dengan ini kamu sudah mengenal kedelapan belas aksara ngalagena dasar. Sekarang kamu bisa menulis banyak kata pendek dengan dua aksara.",
            examples: [
              {
                latin: "sapa",
                meaning: "siapa",
                syllables: [syllable("su-sa"), syllable("su-pa")],
              },
              {
                latin: "lada",
                meaning: "pedas",
                syllables: [syllable("su-la"), syllable("su-da")],
              },
              {
                latin: "rasa",
                meaning: "rasa",
                syllables: [syllable("su-ra"), syllable("su-sa")],
              },
            ],
          },
          newKeyIds: ["su-ya", "su-ra", "su-la", "su-wa", "su-sa", "su-ha"],
          words: [
            {
              latin: "sapa",
              meaning: "siapa",
              syllables: [syllable("su-sa"), syllable("su-pa")],
            },
            {
              latin: "lada",
              meaning: "pedas",
              syllables: [syllable("su-la"), syllable("su-da")],
            },
          ],
        },
        {
          title: "Maca kecap",
          description: "Membaca kata pendek dari aksara ngalagena.",
          explanation: {
            text: "Kata pendek bahasa Sunda bisa ditulis dengan menjajarkan aksara ngalagena. Setiap aksara mewakili satu suku kata yang berakhiran a. Bacalah per suku kata, lalu gabungkan menjadi satu kata.",
            examples: [
              {
                latin: "kaca",
                meaning: "kaca",
                syllables: [syllable("su-ka"), syllable("su-ca")],
              },
              {
                latin: "maca",
                meaning: "membaca",
                syllables: [syllable("su-ma"), syllable("su-ca")],
              },
              {
                latin: "sapa",
                meaning: "siapa",
                syllables: [syllable("su-sa"), syllable("su-pa")],
              },
            ],
          },
          newKeyIds: [],
          words: [],
        },
        {
          title: "Tes unit",
          description: "Soal campuran untuk membuka unit berikutnya.",
          newKeyIds: [],
          words: [],
        },
      ],
    },
    {
      title: "Rarangkén",
      lessons: [
        {
          title: "Panghulu & panyuku",
          description: "Mengubah bunyi a menjadi i dan u.",
          explanation: {
            text: "Rarangkén adalah tanda yang ditempel pada aksara ngalagena untuk mengubah bunyinya. Panghulu ditulis di atas aksara dan mengubah a menjadi i, sedangkan panyuku ditulis di bawah dan mengubah a menjadi u. Aksara yang diberi rarangkén tetap dibaca sebagai satu suku kata.",
            examples: [
              {
                latin: "buku",
                meaning: "buku",
                syllables: [
                  syllable("su-ba", "su-panyuku"),
                  syllable("su-ka", "su-panyuku"),
                ],
              },
              {
                latin: "bumi",
                meaning: "rumah",
                syllables: [
                  syllable("su-ba", "su-panyuku"),
                  syllable("su-ma", "su-panghulu"),
                ],
              },
            ],
          },
          newKeyIds: ["su-panghulu", "su-panyuku"],
          words: [
            {
              latin: "buku",
              meaning: "buku",
              syllables: [
                syllable("su-ba", "su-panyuku"),
                syllable("su-ka", "su-panyuku"),
              ],
            },
            {
              latin: "bumi",
              meaning: "rumah",
              syllables: [
                syllable("su-ba", "su-panyuku"),
                syllable("su-ma", "su-panghulu"),
              ],
            },
          ],
        },
        {
          title: "Vokal é, o, e, eu",
          description: "Empat rarangkén vokal lainnya.",
          explanation: {
            text: "Empat rarangkén vokal lainnya adalah panéléng untuk é, panolong untuk o, pamepet untuk e, dan paneuleung untuk eu. Panéléng ditulis di depan aksara, sedangkan panolong di belakangnya. Pamepet dan paneuleung ditulis di atas aksara.",
            examples: [
              {
                latin: "méja",
                meaning: "meja",
                syllables: [
                  syllable("su-ma", "su-paneleng"),
                  syllable("su-ja"),
                ],
              },
              {
                latin: "roti",
                meaning: "roti",
                syllables: [
                  syllable("su-ra", "su-panolong"),
                  syllable("su-ta", "su-panghulu"),
                ],
              },
            ],
          },
          newKeyIds: [
            "su-paneleng",
            "su-panolong",
            "su-pamepet",
            "su-paneuleung",
          ],
          words: [
            {
              latin: "méja",
              meaning: "meja",
              syllables: [syllable("su-ma", "su-paneleng"), syllable("su-ja")],
            },
            {
              latin: "roti",
              meaning: "roti",
              syllables: [
                syllable("su-ra", "su-panolong"),
                syllable("su-ta", "su-panghulu"),
              ],
            },
          ],
        },
        {
          title: "Penutup suku kata",
          description: "Panyecek, panglayar, pangwisad, dan pamaéh.",
          explanation: {
            text: "Rarangkén penutup menambah bunyi konsonan di akhir suku kata: panyecek untuk ng, panglayar untuk r, dan pangwisad untuk h. Pamaéh mematikan vokal a sehingga aksara hanya dibaca konsonannya. Pamaéh biasanya ada di akhir kata, seperti pada kata hayam.",
            examples: [
              {
                latin: "imah",
                meaning: "rumah",
                syllables: [
                  syllable("su-i"),
                  syllable("su-ma", "su-pangwisad"),
                ],
              },
              {
                latin: "dahar",
                meaning: "makan",
                syllables: [
                  syllable("su-da"),
                  syllable("su-ha", "su-panglayar"),
                ],
              },
              {
                latin: "hayam",
                meaning: "ayam",
                syllables: [
                  syllable("su-ha"),
                  syllable("su-ya"),
                  syllable("su-ma", "su-pamaeh"),
                ],
              },
            ],
          },
          newKeyIds: [
            "su-panyecek",
            "su-panglayar",
            "su-pangwisad",
            "su-pamaeh",
          ],
          words: [
            {
              latin: "imah",
              meaning: "rumah",
              syllables: [syllable("su-i"), syllable("su-ma", "su-pangwisad")],
            },
            {
              latin: "dahar",
              meaning: "makan",
              syllables: [syllable("su-da"), syllable("su-ha", "su-panglayar")],
            },
            {
              latin: "hayam",
              meaning: "ayam",
              syllables: [
                syllable("su-ha"),
                syllable("su-ya"),
                syllable("su-ma", "su-pamaeh"),
              ],
            },
          ],
        },
        {
          title: "Sisipan",
          description: "Pamingkal, panyakra, dan panyiku di tengah suku kata.",
          explanation: {
            text: "Pamingkal, panyakra, dan panyiku menyisipkan bunyi y, r, dan l di tengah suku kata. Ketiganya ditempel di bawah aksara ngalagena. Contohnya, pa yang diberi panyakra dibaca pra.",
            examples: [
              {
                latin: "prabu",
                meaning: "raja",
                syllables: [
                  syllable("su-pa", "su-panyakra"),
                  syllable("su-ba", "su-panyuku"),
                ],
              },
            ],
          },
          newKeyIds: ["su-pamingkal", "su-panyakra", "su-panyiku"],
          words: [
            {
              latin: "prabu",
              meaning: "raja",
              syllables: [
                syllable("su-pa", "su-panyakra"),
                syllable("su-ba", "su-panyuku"),
              ],
            },
          ],
        },
        {
          title: "Tes unit",
          description: "Soal campuran untuk membuka unit berikutnya.",
          newKeyIds: [],
          words: [],
        },
      ],
    },
    {
      title: "Angka Sunda",
      lessons: [
        {
          title: "Angka 0 sampai 4",
          description: "Lima angka Sunda pertama.",
          explanation: {
            text: "Aksara Sunda punya lambang angka sendiri dari 0 sampai 9. Di pelajaran ini kamu kenalan dengan 0, 1, 2, 3, dan 4. Angka Sunda ditulis dari kiri ke kanan, sama seperti angka biasa.",
            examples: [
              {
                latin: "3",
                meaning: "tiga",
                syllables: [syllable("su-digit-3")],
              },
              {
                latin: "40",
                meaning: "empat puluh",
                syllables: [syllable("su-digit-4"), syllable("su-digit-0")],
              },
            ],
            note: "Dalam tulisan, bilangan beraksara Sunda biasanya diapit garis tegak agar tidak tertukar dengan aksara ngalagena.",
          },
          newKeyIds: [
            "su-digit-0",
            "su-digit-1",
            "su-digit-2",
            "su-digit-3",
            "su-digit-4",
          ],
          words: [],
        },
        {
          title: "Angka 5 sampai 9",
          description: "Lima angka Sunda berikutnya.",
          explanation: {
            text: "Lima angka berikutnya adalah 5, 6, 7, 8, dan 9. Sekarang kamu sudah mengenal semua angka Sunda. Beberapa angka bentuknya mirip aksara ngalagena, jadi perhatikan baik-baik.",
            examples: [
              {
                latin: "9",
                meaning: "sembilan",
                syllables: [syllable("su-digit-9")],
              },
              {
                latin: "56",
                meaning: "lima puluh enam",
                syllables: [syllable("su-digit-5"), syllable("su-digit-6")],
              },
            ],
          },
          newKeyIds: [
            "su-digit-5",
            "su-digit-6",
            "su-digit-7",
            "su-digit-8",
            "su-digit-9",
          ],
          words: [],
        },
        {
          title: "Bilangan puluhan",
          description: "Menulis bilangan dua angka.",
          explanation: {
            text: "Bilangan dua angka ditulis dengan menjajarkan angka puluhan lalu angka satuan. Misalnya, 17 ditulis dengan angka 1 lalu angka 7. Aturannya sama dengan angka yang biasa kamu pakai.",
            examples: [
              {
                latin: "17",
                meaning: "tujuh belas",
                syllables: [syllable("su-digit-1"), syllable("su-digit-7")],
              },
              {
                latin: "45",
                meaning: "empat puluh lima",
                syllables: [syllable("su-digit-4"), syllable("su-digit-5")],
              },
              {
                latin: "28",
                meaning: "dua puluh delapan",
                syllables: [syllable("su-digit-2"), syllable("su-digit-8")],
              },
            ],
          },
          newKeyIds: [],
          words: [
            {
              latin: "17",
              meaning: "tujuh belas",
              syllables: [syllable("su-digit-1"), syllable("su-digit-7")],
            },
            {
              latin: "45",
              meaning: "empat puluh lima",
              syllables: [syllable("su-digit-4"), syllable("su-digit-5")],
            },
          ],
        },
        {
          title: "Nulis taun",
          description: "Menulis angka tahun dengan aksara Sunda.",
          explanation: {
            text: "Angka tahun ditulis dengan empat angka berjajar, misalnya 2026. Tulis dari angka ribuan sampai satuan, dari kiri ke kanan. Dalam tulisan, bilangan biasanya diapit garis tegak agar tidak tertukar dengan aksara.",
            examples: [
              {
                latin: "2026",
                meaning: "tahun dua ribu dua puluh enam",
                syllables: [
                  syllable("su-digit-2"),
                  syllable("su-digit-0"),
                  syllable("su-digit-2"),
                  syllable("su-digit-6"),
                ],
              },
              {
                latin: "1945",
                meaning: "tahun kemerdekaan Indonesia",
                syllables: [
                  syllable("su-digit-1"),
                  syllable("su-digit-9"),
                  syllable("su-digit-4"),
                  syllable("su-digit-5"),
                ],
              },
            ],
          },
          newKeyIds: [],
          words: [
            {
              latin: "2026",
              meaning: "tahun dua ribu dua puluh enam",
              syllables: [
                syllable("su-digit-2"),
                syllable("su-digit-0"),
                syllable("su-digit-2"),
                syllable("su-digit-6"),
              ],
            },
          ],
        },
        {
          title: "Tes unit",
          description: "Soal campuran untuk menutup materi aksara Sunda.",
          newKeyIds: [],
          words: [],
        },
      ],
    },
  ],
};
