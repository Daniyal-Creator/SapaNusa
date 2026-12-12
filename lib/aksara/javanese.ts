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
