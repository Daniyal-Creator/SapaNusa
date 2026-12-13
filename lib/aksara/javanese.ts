import {
  attachedKeys,
  digitKeys,
  standaloneKeys,
  syllable,
} from "./key-builders";
import type { AksaraKey, AksaraLessonSeed, AksaraScript } from "./types";

const JAVANESE_ZERO = 0xa9d0;
const PANGKON = "꧀";

const CONSONANT_SPECS = [
  { id: "jv-ha", insert: "ꦲ", latin: "ha" },
  { id: "jv-na", insert: "ꦤ", latin: "na" },
  { id: "jv-ca", insert: "ꦕ", latin: "ca" },
  { id: "jv-ra", insert: "ꦫ", latin: "ra" },
  { id: "jv-ka", insert: "ꦏ", latin: "ka" },
  { id: "jv-da", insert: "ꦢ", latin: "da" },
  { id: "jv-ta", insert: "ꦠ", latin: "ta" },
  { id: "jv-sa", insert: "ꦱ", latin: "sa" },
  { id: "jv-wa", insert: "ꦮ", latin: "wa" },
  { id: "jv-la", insert: "ꦭ", latin: "la" },
  { id: "jv-pa", insert: "ꦥ", latin: "pa" },
  { id: "jv-dha", insert: "ꦝ", latin: "dha" },
  { id: "jv-ja", insert: "ꦗ", latin: "ja" },
  { id: "jv-ya", insert: "ꦪ", latin: "ya" },
  { id: "jv-nya", insert: "ꦚ", latin: "nya" },
  { id: "jv-ma", insert: "ꦩ", latin: "ma" },
  { id: "jv-ga", insert: "ꦒ", latin: "ga" },
  { id: "jv-ba", insert: "ꦧ", latin: "ba" },
  { id: "jv-tha", insert: "ꦛ", latin: "tha" },
  { id: "jv-nga", insert: "ꦔ", latin: "nga" },
];

const CONSONANTS = standaloneKeys("consonant", CONSONANT_SPECS);

const VOWEL_SIGNS = attachedKeys("vowel-sign", [
  { id: "jv-wulu", insert: "ꦶ", latin: "-i", name: "wulu" },
  { id: "jv-suku", insert: "ꦸ", latin: "-u", name: "suku" },
  { id: "jv-taling", insert: "ꦺ", latin: "-é", name: "taling" },
  {
    id: "jv-taling-tarung",
    insert: "ꦺꦴ",
    latin: "-o",
    name: "taling tarung",
  },
  { id: "jv-pepet", insert: "ꦼ", latin: "-e", name: "pepet" },
]);

const FINALS = attachedKeys("final", [
  { id: "jv-cecak", insert: "ꦁ", latin: "-ng", name: "cecak" },
  { id: "jv-layar", insert: "ꦂ", latin: "-r", name: "layar" },
  { id: "jv-wignyan", insert: "ꦃ", latin: "-h", name: "wignyan" },
  { id: "jv-pangkon", insert: PANGKON, latin: "mati", name: "pangkon" },
]);

// Pasangan diketik sebagai pangkon + aksara dasar; font menggambarnya sebagai bentuk pasangan di bawah aksara sebelumnya.
const PASANGAN: AksaraKey[] = attachedKeys(
  "pasangan",
  CONSONANT_SPECS.map(({ id, insert, latin }) => ({
    id: toPasanganId(id),
    insert: `${PANGKON}${insert}`,
    latin: `-${latin}`,
    name: `pasangan ${latin}`,
  })),
);

const NUMBERS = digitKeys("jv-digit", JAVANESE_ZERO);

function toPasanganId(consonantId: string) {
  return `${consonantId}-pasangan`;
}

function pasanganIdsFor(consonantIds: string[]) {
  return consonantIds.map(toPasanganId);
}

const UNIT_TEST: AksaraLessonSeed = {
  title: "Tes unit",
  description: "Soal campuran untuk membuka unit berikutnya.",
  newKeyIds: [],
  words: [],
};

const NGLEGENA_ROWS = [
  ["jv-ha", "jv-na", "jv-ca", "jv-ra", "jv-ka"],
  ["jv-da", "jv-ta", "jv-sa", "jv-wa", "jv-la"],
  ["jv-pa", "jv-dha", "jv-ja", "jv-ya", "jv-nya"],
  ["jv-ma", "jv-ga", "jv-ba", "jv-tha", "jv-nga"],
];

export const JAVANESE_SCRIPT: AksaraScript = {
  languageCode: "jv",
  name: "Aksara Jawa",
  keys: [...CONSONANTS, ...VOWEL_SIGNS, ...FINALS, ...PASANGAN, ...NUMBERS],
  keyboardGroups: ["consonant", "vowel-sign", "final", "pasangan", "number"],
  units: [
    {
      title: "Aksara Nglegena",
      lessons: [
        {
          title: "ha na ca ra ka",
          description: "Baris pertama hanacaraka.",
          explanation: {
            text: "Aksara dasar Jawa disebut aksara nglegena, dan setiap aksara dibaca dengan vokal a. Urutannya dihafal lewat rangkaian hanacaraka. Baris pertamanya adalah ha, na, ca, ra, dan ka.",
            examples: [
              {
                latin: "ana",
                meaning: "ada",
                syllables: [syllable("jv-ha"), syllable("jv-na")],
              },
              {
                latin: "raka",
                meaning: "kakak",
                syllables: [syllable("jv-ra"), syllable("jv-ka")],
              },
            ],
            note: "Rangkaian hanacaraka sering dikaitkan dengan legenda Aji Saka dan dua abdinya, Dora dan Sembada.",
          },
          newKeyIds: NGLEGENA_ROWS[0],
          words: [
            {
              latin: "ana",
              meaning: "ada",
              syllables: [syllable("jv-ha"), syllable("jv-na")],
            },
            {
              latin: "raka",
              meaning: "kakak",
              syllables: [syllable("jv-ra"), syllable("jv-ka")],
            },
          ],
        },
        {
          title: "da ta sa wa la",
          description: "Baris kedua hanacaraka.",
          explanation: {
            text: "Baris kedua hanacaraka berisi da, ta, sa, wa, dan la. Bunyi da dan ta di sini diucapkan dengan ujung lidah menyentuh gigi atas. Gabungkan dengan aksara baris pertama untuk membentuk kata baru.",
            examples: [
              {
                latin: "lara",
                meaning: "sakit",
                syllables: [syllable("jv-la"), syllable("jv-ra")],
              },
              {
                latin: "kala",
                meaning: "waktu",
                syllables: [syllable("jv-ka"), syllable("jv-la")],
              },
            ],
          },
          newKeyIds: NGLEGENA_ROWS[1],
          words: [
            {
              latin: "lara",
              meaning: "sakit",
              syllables: [syllable("jv-la"), syllable("jv-ra")],
            },
          ],
        },
        {
          title: "pa dha ja ya nya",
          description: "Baris ketiga hanacaraka.",
          explanation: {
            text: "Baris ketiga hanacaraka berisi pa, dha, ja, ya, dan nya. Bunyi dha diucapkan dengan ujung lidah ditekuk ke langit-langit mulut, berbeda dengan da. Bunyi nya ditulis dengan satu aksara, bukan gabungan na dan ya.",
            examples: [
              {
                latin: "padha",
                meaning: "sama",
                syllables: [syllable("jv-pa"), syllable("jv-dha")],
              },
              {
                latin: "sapa",
                meaning: "siapa",
                syllables: [syllable("jv-sa"), syllable("jv-pa")],
              },
            ],
          },
          newKeyIds: NGLEGENA_ROWS[2],
          words: [
            {
              latin: "padha",
              meaning: "sama",
              syllables: [syllable("jv-pa"), syllable("jv-dha")],
            },
            {
              latin: "sapa",
              meaning: "siapa",
              syllables: [syllable("jv-sa"), syllable("jv-pa")],
            },
          ],
        },
        {
          title: "ma ga ba tha nga",
          description: "Baris terakhir hanacaraka.",
          explanation: {
            text: "Baris terakhir hanacaraka berisi ma, ga, ba, tha, dan nga. Seperti dha, bunyi tha diucapkan dengan ujung lidah ditekuk. Setelah pelajaran ini kamu sudah mengenal kedua puluh aksara nglegena.",
            examples: [
              {
                latin: "bata",
                meaning: "batu bata",
                syllables: [syllable("jv-ba"), syllable("jv-ta")],
              },
              {
                latin: "jaga",
                meaning: "jaga",
                syllables: [syllable("jv-ja"), syllable("jv-ga")],
              },
            ],
          },
          newKeyIds: NGLEGENA_ROWS[3],
          words: [
            {
              latin: "bata",
              meaning: "batu bata",
              syllables: [syllable("jv-ba"), syllable("jv-ta")],
            },
          ],
        },
        UNIT_TEST,
      ],
    },
    {
      title: "Sandhangan Swara",
      lessons: [
        {
          title: "Wulu & suku",
          description: "Mengubah bunyi a menjadi i dan u.",
          explanation: {
            text: "Sandhangan adalah tanda yang ditempel pada aksara nglegena untuk mengubah bunyinya. Wulu ditulis di atas aksara dan mengubah a menjadi i, sedangkan suku ditulis di bawah dan mengubah a menjadi u. Aksara yang diberi sandhangan tetap dibaca sebagai satu suku kata.",
            examples: [
              {
                latin: "buku",
                meaning: "buku",
                syllables: [
                  syllable("jv-ba", "jv-suku"),
                  syllable("jv-ka", "jv-suku"),
                ],
              },
              {
                latin: "siji",
                meaning: "satu",
                syllables: [
                  syllable("jv-sa", "jv-wulu"),
                  syllable("jv-ja", "jv-wulu"),
                ],
              },
            ],
          },
          newKeyIds: ["jv-wulu", "jv-suku"],
          words: [
            {
              latin: "buku",
              meaning: "buku",
              syllables: [
                syllable("jv-ba", "jv-suku"),
                syllable("jv-ka", "jv-suku"),
              ],
            },
            {
              latin: "siji",
              meaning: "satu",
              syllables: [
                syllable("jv-sa", "jv-wulu"),
                syllable("jv-ja", "jv-wulu"),
              ],
            },
          ],
        },
        {
          title: "Taling & taling tarung",
          description: "Bunyi é dan o.",
          explanation: {
            text: "Taling ditulis di depan aksara dan mengubah a menjadi é. Taling tarung terdiri dari taling di depan dan tarung di belakang aksara, lalu mengubah a menjadi o. Ingat, taling ditulis lebih dulu walaupun dibaca setelah konsonannya.",
            examples: [
              {
                latin: "loro",
                meaning: "dua",
                syllables: [
                  syllable("jv-la", "jv-taling-tarung"),
                  syllable("jv-ra", "jv-taling-tarung"),
                ],
              },
              {
                latin: "méja",
                meaning: "meja",
                syllables: [syllable("jv-ma", "jv-taling"), syllable("jv-ja")],
              },
            ],
          },
          newKeyIds: ["jv-taling", "jv-taling-tarung"],
          words: [
            {
              latin: "loro",
              meaning: "dua",
              syllables: [
                syllable("jv-la", "jv-taling-tarung"),
                syllable("jv-ra", "jv-taling-tarung"),
              ],
            },
            {
              latin: "méja",
              meaning: "meja",
              syllables: [syllable("jv-ma", "jv-taling"), syllable("jv-ja")],
            },
          ],
        },
        {
          title: "Pepet",
          description: "Bunyi e seperti pada kata telu.",
          explanation: {
            text: "Pepet ditulis di atas aksara dan mengubah a menjadi e, seperti bunyi e pada kata telu. Bunyi ini berbeda dengan é yang ditulis dengan taling. Bandingkan sega dan méja untuk melihat bedanya.",
            examples: [
              {
                latin: "telu",
                meaning: "tiga",
                syllables: [
                  syllable("jv-ta", "jv-pepet"),
                  syllable("jv-la", "jv-suku"),
                ],
              },
              {
                latin: "sega",
                meaning: "nasi",
                syllables: [syllable("jv-sa", "jv-pepet"), syllable("jv-ga")],
              },
            ],
          },
          newKeyIds: ["jv-pepet"],
          words: [
            {
              latin: "telu",
              meaning: "tiga",
              syllables: [
                syllable("jv-ta", "jv-pepet"),
                syllable("jv-la", "jv-suku"),
              ],
            },
            {
              latin: "sega",
              meaning: "nasi",
              syllables: [syllable("jv-sa", "jv-pepet"), syllable("jv-ga")],
            },
          ],
        },
        {
          title: "Maca tembung",
          description: "Membaca kata dengan sandhangan swara.",
          explanation: {
            text: "Kata bahasa Jawa dibaca per suku kata, yaitu satu aksara beserta sandhangannya. Gabungkan wulu, suku, taling, taling tarung, dan pepet untuk membaca kata yang lebih beragam. Bacalah pelan-pelan dari kiri ke kanan.",
            examples: [
              {
                latin: "buku",
                meaning: "buku",
                syllables: [
                  syllable("jv-ba", "jv-suku"),
                  syllable("jv-ka", "jv-suku"),
                ],
              },
              {
                latin: "loro",
                meaning: "dua",
                syllables: [
                  syllable("jv-la", "jv-taling-tarung"),
                  syllable("jv-ra", "jv-taling-tarung"),
                ],
              },
              {
                latin: "sega",
                meaning: "nasi",
                syllables: [syllable("jv-sa", "jv-pepet"), syllable("jv-ga")],
              },
            ],
          },
          newKeyIds: [],
          words: [],
        },
        UNIT_TEST,
      ],
    },
    {
      title: "Sandhangan Panyigeg",
      lessons: [
        {
          title: "Cecak & layar",
          description: "Penutup suku kata -ng dan -r.",
          explanation: {
            text: "Sandhangan panyigeg menambah bunyi konsonan di akhir suku kata. Cecak ditulis di atas aksara untuk bunyi ng, dan layar ditulis di atas aksara untuk bunyi r. Dengan panyigeg, kata seperti pasar bisa ditulis tanpa aksara tambahan.",
            examples: [
              {
                latin: "wong",
                meaning: "orang",
                syllables: [syllable("jv-wa", "jv-taling-tarung", "jv-cecak")],
              },
              {
                latin: "pasar",
                meaning: "pasar",
                syllables: [syllable("jv-pa"), syllable("jv-sa", "jv-layar")],
              },
            ],
          },
          newKeyIds: ["jv-cecak", "jv-layar"],
          words: [
            {
              latin: "wong",
              meaning: "orang",
              syllables: [syllable("jv-wa", "jv-taling-tarung", "jv-cecak")],
            },
            {
              latin: "pasar",
              meaning: "pasar",
              syllables: [syllable("jv-pa"), syllable("jv-sa", "jv-layar")],
            },
          ],
        },
        {
          title: "Wignyan",
          description: "Penutup suku kata -h.",
          explanation: {
            text: "Wignyan menambah bunyi h di akhir suku kata dan ditulis di belakang aksara. Bunyi h banyak muncul di akhir kata bahasa Jawa, misalnya omah dan gajah. Wignyan juga bisa digabung dengan sandhangan swara seperti taling tarung.",
            examples: [
              {
                latin: "omah",
                meaning: "rumah",
                syllables: [
                  syllable("jv-ha", "jv-taling-tarung"),
                  syllable("jv-ma", "jv-wignyan"),
                ],
              },
              {
                latin: "gajah",
                meaning: "gajah",
                syllables: [syllable("jv-ga"), syllable("jv-ja", "jv-wignyan")],
              },
            ],
          },
          newKeyIds: ["jv-wignyan"],
          words: [
            {
              latin: "omah",
              meaning: "rumah",
              syllables: [
                syllable("jv-ha", "jv-taling-tarung"),
                syllable("jv-ma", "jv-wignyan"),
              ],
            },
            {
              latin: "gajah",
              meaning: "gajah",
              syllables: [syllable("jv-ga"), syllable("jv-ja", "jv-wignyan")],
            },
          ],
        },
        {
          title: "Pangkon",
          description: "Mematikan bunyi vokal di akhir kata.",
          explanation: {
            text: "Pangkon mematikan vokal a sehingga aksara hanya dibaca konsonannya. Pangkon dipakai di akhir kata yang berakhiran konsonan selain ng, r, dan h. Contohnya, na yang diberi pangkon dibaca n pada kata mangan.",
            examples: [
              {
                latin: "mangan",
                meaning: "makan",
                syllables: [
                  syllable("jv-ma"),
                  syllable("jv-nga"),
                  syllable("jv-na", "jv-pangkon"),
                ],
              },
            ],
          },
          newKeyIds: ["jv-pangkon"],
          words: [
            {
              latin: "mangan",
              meaning: "makan",
              syllables: [
                syllable("jv-ma"),
                syllable("jv-nga"),
                syllable("jv-na", "jv-pangkon"),
              ],
            },
          ],
        },
        {
          title: "Ulang panyigeg",
          description: "Latihan semua sandhangan panyigeg.",
          explanation: {
            text: "Sandhangan panyigeg terdiri dari cecak untuk ng, layar untuk r, wignyan untuk h, dan pangkon untuk mematikan vokal. Di pelajaran ini kamu mengulang semuanya sebelum Tes Unit. Perhatikan letak tiap sandhangan terhadap aksaranya.",
            examples: [
              {
                latin: "wong",
                meaning: "orang",
                syllables: [syllable("jv-wa", "jv-taling-tarung", "jv-cecak")],
              },
              {
                latin: "omah",
                meaning: "rumah",
                syllables: [
                  syllable("jv-ha", "jv-taling-tarung"),
                  syllable("jv-ma", "jv-wignyan"),
                ],
              },
              {
                latin: "mangan",
                meaning: "makan",
                syllables: [
                  syllable("jv-ma"),
                  syllable("jv-nga"),
                  syllable("jv-na", "jv-pangkon"),
                ],
              },
            ],
          },
          newKeyIds: [],
          words: [],
        },
        UNIT_TEST,
      ],
    },
    {
      title: "Pasangan",
      lessons: [
        {
          title: "Pasangan ha sampai ka",
          description: "Pasangan untuk baris pertama hanacaraka.",
          explanation: {
            text: "Pasangan dipakai saat konsonan mati di tengah kata diikuti konsonan lain, karena pangkon tidak dipakai di tengah kata. Aksara sesudah konsonan mati ditulis dalam bentuk pasangan. Di pelajaran ini kamu belajar pasangan ha, na, ca, ra, dan ka.",
            examples: [
              {
                latin: "anak kucing",
                meaning: "anak kucing",
                syllables: [
                  syllable("jv-ha"),
                  syllable("jv-na"),
                  syllable("jv-ka", "jv-ka-pasangan", "jv-suku"),
                  syllable("jv-ca", "jv-wulu", "jv-cecak"),
                ],
              },
            ],
          },
          newKeyIds: pasanganIdsFor(NGLEGENA_ROWS[0]),
          words: [
            {
              latin: "anak kucing",
              meaning: "anak kucing",
              syllables: [
                syllable("jv-ha"),
                syllable("jv-na"),
                syllable("jv-ka", "jv-ka-pasangan", "jv-suku"),
                syllable("jv-ca", "jv-wulu", "jv-cecak"),
              ],
            },
          ],
        },
        {
          title: "Pasangan da sampai la",
          description: "Pasangan untuk baris kedua hanacaraka.",
          explanation: {
            text: "Baris kedua juga punya pasangan, yaitu da, ta, sa, wa, dan la. Sebagian pasangan bentuknya berbeda dari aksara aslinya, jadi perlu dihafal. Pasangan tetap bisa diberi sandhangan seperti suku.",
            examples: [
              {
                latin: "wis lunga",
                meaning: "sudah pergi",
                syllables: [
                  syllable("jv-wa", "jv-wulu"),
                  syllable("jv-sa", "jv-la-pasangan", "jv-suku"),
                  syllable("jv-nga"),
                ],
              },
            ],
          },
          newKeyIds: pasanganIdsFor(NGLEGENA_ROWS[1]),
          words: [
            {
              latin: "wis lunga",
              meaning: "sudah pergi",
              syllables: [
                syllable("jv-wa", "jv-wulu"),
                syllable("jv-sa", "jv-la-pasangan", "jv-suku"),
                syllable("jv-nga"),
              ],
            },
          ],
        },
        {
          title: "Pasangan pa sampai nya",
          description: "Pasangan untuk baris ketiga hanacaraka.",
          explanation: {
            text: "Pasangan baris ketiga adalah pa, dha, ja, ya, dan nya. Kebanyakan pasangan ditulis di bawah aksara sebelumnya, tetapi beberapa pasangan seperti pa ditulis di belakangnya. Contohnya ada pada kata jajan pasar.",
            examples: [
              {
                latin: "jajan pasar",
                meaning: "kue tradisional",
                syllables: [
                  syllable("jv-ja"),
                  syllable("jv-ja"),
                  syllable("jv-na", "jv-pa-pasangan"),
                  syllable("jv-sa", "jv-layar"),
                ],
              },
            ],
          },
          newKeyIds: pasanganIdsFor(NGLEGENA_ROWS[2]),
          words: [
            {
              latin: "jajan pasar",
              meaning: "kue tradisional",
              syllables: [
                syllable("jv-ja"),
                syllable("jv-ja"),
                syllable("jv-na", "jv-pa-pasangan"),
                syllable("jv-sa", "jv-layar"),
              ],
            },
          ],
        },
        {
          title: "Pasangan ma sampai nga",
          description: "Pasangan untuk baris terakhir hanacaraka.",
          explanation: {
            text: "Pasangan baris terakhir adalah ma, ga, ba, tha, dan nga. Dengan ini kamu sudah mengenal pasangan untuk kedua puluh aksara nglegena. Contohnya, kata tamba memakai pasangan ba setelah ma yang dimatikan.",
            examples: [
              {
                latin: "tamba",
                meaning: "obat",
                syllables: [
                  syllable("jv-ta"),
                  syllable("jv-ma", "jv-ba-pasangan"),
                ],
              },
            ],
          },
          newKeyIds: pasanganIdsFor(NGLEGENA_ROWS[3]),
          words: [
            {
              latin: "tamba",
              meaning: "obat",
              syllables: [
                syllable("jv-ta"),
                syllable("jv-ma", "jv-ba-pasangan"),
              ],
            },
          ],
        },
        UNIT_TEST,
      ],
    },
    {
      title: "Angka Jawa",
      lessons: [
        {
          title: "Angka 0 sampai 4",
          description: "Lima angka Jawa pertama.",
          explanation: {
            text: "Aksara Jawa punya lambang angka sendiri dari 0 sampai 9. Di pelajaran ini kamu kenalan dengan 0, 1, 2, 3, dan 4. Angka Jawa ditulis dari kiri ke kanan, sama seperti angka biasa.",
            examples: [
              {
                latin: "3",
                meaning: "tiga",
                syllables: [syllable("jv-digit-3")],
              },
              {
                latin: "40",
                meaning: "empat puluh",
                syllables: [syllable("jv-digit-4"), syllable("jv-digit-0")],
              },
            ],
            note: "Dalam tulisan, bilangan beraksara Jawa biasanya diapit tanda pada pangkat agar tidak tertukar dengan aksara nglegena.",
          },
          newKeyIds: [
            "jv-digit-0",
            "jv-digit-1",
            "jv-digit-2",
            "jv-digit-3",
            "jv-digit-4",
          ],
          words: [],
        },
        {
          title: "Angka 5 sampai 9",
          description: "Lima angka Jawa berikutnya.",
          explanation: {
            text: "Lima angka berikutnya adalah 5, 6, 7, 8, dan 9. Sekarang kamu sudah mengenal semua angka Jawa. Beberapa angka bentuknya mirip aksara nglegena, jadi perhatikan baik-baik.",
            examples: [
              {
                latin: "9",
                meaning: "sembilan",
                syllables: [syllable("jv-digit-9")],
              },
              {
                latin: "56",
                meaning: "lima puluh enam",
                syllables: [syllable("jv-digit-5"), syllable("jv-digit-6")],
              },
            ],
          },
          newKeyIds: [
            "jv-digit-5",
            "jv-digit-6",
            "jv-digit-7",
            "jv-digit-8",
            "jv-digit-9",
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
                syllables: [syllable("jv-digit-1"), syllable("jv-digit-7")],
              },
              {
                latin: "45",
                meaning: "empat puluh lima",
                syllables: [syllable("jv-digit-4"), syllable("jv-digit-5")],
              },
              {
                latin: "28",
                meaning: "dua puluh delapan",
                syllables: [syllable("jv-digit-2"), syllable("jv-digit-8")],
              },
            ],
          },
          newKeyIds: [],
          words: [
            {
              latin: "17",
              meaning: "tujuh belas",
              syllables: [syllable("jv-digit-1"), syllable("jv-digit-7")],
            },
            {
              latin: "45",
              meaning: "empat puluh lima",
              syllables: [syllable("jv-digit-4"), syllable("jv-digit-5")],
            },
          ],
        },
        {
          title: "Nulis taun",
          description: "Menulis angka tahun dengan aksara Jawa.",
          explanation: {
            text: "Angka tahun ditulis dengan empat angka berjajar, misalnya 2026. Tulis dari angka ribuan sampai satuan, dari kiri ke kanan. Dalam tulisan, bilangan biasanya diapit tanda pada pangkat agar tidak tertukar dengan aksara.",
            examples: [
              {
                latin: "2026",
                meaning: "tahun dua ribu dua puluh enam",
                syllables: [
                  syllable("jv-digit-2"),
                  syllable("jv-digit-0"),
                  syllable("jv-digit-2"),
                  syllable("jv-digit-6"),
                ],
              },
              {
                latin: "1945",
                meaning: "tahun kemerdekaan Indonesia",
                syllables: [
                  syllable("jv-digit-1"),
                  syllable("jv-digit-9"),
                  syllable("jv-digit-4"),
                  syllable("jv-digit-5"),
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
                syllable("jv-digit-2"),
                syllable("jv-digit-0"),
                syllable("jv-digit-2"),
                syllable("jv-digit-6"),
              ],
            },
          ],
        },
        {
          ...UNIT_TEST,
          description: "Soal campuran untuk menutup materi aksara Jawa.",
        },
      ],
    },
  ],
};
