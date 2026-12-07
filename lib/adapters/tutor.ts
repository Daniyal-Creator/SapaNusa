import type { LanguageCode } from "@/lib/languages";
import {
  applyCorrectionRules,
  type Correction,
  type CorrectionRule,
} from "@/lib/tutor/correction";
import type { TutorMode } from "@/lib/tutor/modes";
import { hasSimulationFlag } from "./simulation-flags";

export type TutorTurn = { role: "learner" | "tutor"; text: string };

export type TutorReplyRequest = {
  mode: TutorMode;
  languageCode: LanguageCode;
  level: number;
  topic: string;
  history: TutorTurn[];
};

export type CorrectionRequest = {
  sentence: string;
  languageCode: LanguageCode;
  mode: TutorMode;
};

// Antarmuka sama dengan versi akhir: /api/ai/chat (streamText) mengalirkan potongan teks, /api/ai/correct (generateObject) mengembalikan koreksi.
export type TutorReplier = (
  request: TutorReplyRequest,
) => AsyncIterable<string>;
export type Corrector = (request: CorrectionRequest) => Promise<Correction>;

// Riwayat yang dikirim ke AI dibatasi agar hemat token (tech-spec 2.9).
export const MAX_HISTORY_TURNS = 10;

export function recentHistory(history: TutorTurn[]): TutorTurn[] {
  return history.slice(-MAX_HISTORY_TURNS);
}

const WORD_DELAY_MS = 70;
const THINKING_MS = 600;
const CORRECTION_MS = 800;
const REPLY_FAILURE_FLAG = { name: "balasan", value: "gagal" };
const CORRECTION_FAILURE_FLAG = { name: "koreksi", value: "gagal" };

const SIMULATED_REPLIES: Record<LanguageCode, Record<TutorMode, string[]>> = {
  jv: {
    chat: [
      "Wah, sekul goreng! Ngangge endhog boten?",
      "Sae sanget. Biasanipun sarapan jam pinten?",
      "Kula remen teh anget menawi enjing. Panjenengan remen ngunjuk menapa?",
    ],
    correct: [
      "Matur nuwun. Saking pundi asalipun?",
      "Sae! Sakmenika sekolah utawi nyambut damel?",
      "Kalimatipun sampun langkung sae. Mangga dipunlajengaken.",
    ],
    card: [
      "Sekul goreng setunggal nggih. Ngunjukipun menapa?",
      "Sampun kula cathet. Badhe dipunbungkus utawi dhahar ing ngriki?",
      "Sedaya dados kalih dasa ewu. Matur nuwun!",
    ],
  },
  su: {
    chat: [
      "Wah, sangu goreng! Nganggo endog henteu?",
      "Saé pisan. Biasana sasarap tabuh sabaraha?",
      "Abdi resep cikopi haneut énjing-énjing. Anjeun resep nginum naon?",
    ],
    correct: [
      "Hatur nuhun. Ti mana asalna?",
      "Saé! Ayeuna sakola atanapi damel?",
      "Kalimahna parantos langkung saé. Mangga diteraskeun.",
    ],
    card: [
      "Sangu goreng hiji nya. Leueutna naon?",
      "Parantos dicatet. Bade dibungkus atanapi tuang di dieu?",
      "Sadayana janten dua puluh rébu. Hatur nuhun!",
    ],
  },
};

const SIMULATED_RULES: Record<LanguageCode, CorrectionRule[]> = {
  jv: [
    {
      word: "pinjam",
      correction: "ngampil",
      explanation:
        "“Pinjam” adalah kata bahasa Indonesia. Dalam krama: ngampil.",
      type: "vocabulary",
    },
    {
      word: "aku",
      correction: "kula",
      explanation: "Kata “saya” dalam krama.",
      type: "politeness",
    },
    {
      word: "mangan",
      correction: "nedha",
      explanation: "“Makan” untuk diri sendiri dalam krama.",
      type: "politeness",
    },
    {
      word: "sega",
      correction: "sekul",
      explanation: "“Nasi” dalam krama.",
      type: "politeness",
    },
    {
      word: "omah",
      correction: "griya",
      explanation: "“Rumah” dalam krama.",
      type: "politeness",
    },
  ],
  su: [
    {
      word: "lupa",
      correction: "hilap",
      explanation:
        "“Lupa” adalah kata bahasa Indonesia. Dalam basa lemes: hilap.",
      type: "vocabulary",
    },
    {
      word: "aing",
      correction: "abdi",
      explanation: "Kata “saya” yang sopan (lemes).",
      type: "politeness",
    },
    {
      word: "dahar",
      correction: "neda",
      explanation: "“Makan” untuk diri sendiri dalam basa lemes.",
      type: "politeness",
    },
    {
      word: "maneh",
      correction: "anjeun",
      explanation: "Kata “kamu” yang sopan.",
      type: "politeness",
    },
    {
      word: "imah",
      correction: "bumi",
      explanation: "“Rumah” dalam basa lemes.",
      type: "politeness",
    },
  ],
};

function wait(durationMs: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, durationMs));
}

// shortcut: balasan diambil bergiliran dari daftar tetap dan dialirkan per kata. ?balasan=gagal membuatnya gagal. Hapus saat /api/ai/chat dipasang.
export const simulatedReplier: TutorReplier = async function* ({
  mode,
  languageCode,
  history,
}) {
  await wait(THINKING_MS);
  if (hasSimulationFlag(REPLY_FAILURE_FLAG.name, REPLY_FAILURE_FLAG.value)) {
    throw new Error("Balasan simulasi gagal.");
  }

  const replies = SIMULATED_REPLIES[languageCode][mode];
  const learnerTurnCount = history.filter(
    ({ role }) => role === "learner",
  ).length;
  const reply = replies[(learnerTurnCount - 1) % replies.length];

  for (const word of reply.split(" ")) {
    await wait(WORD_DELAY_MS);
    yield `${word} `;
  }
};

// shortcut: koreksi hanya mengenali beberapa kata ngoko/loma. ?koreksi=gagal membuatnya gagal. Hapus saat /api/ai/correct dipasang.
export const simulatedCorrector: Corrector = async ({
  sentence,
  languageCode,
}) => {
  await wait(CORRECTION_MS);
  if (
    hasSimulationFlag(
      CORRECTION_FAILURE_FLAG.name,
      CORRECTION_FAILURE_FLAG.value,
    )
  ) {
    throw new Error("Koreksi simulasi gagal.");
  }
  return correctWithSimulatedRules(sentence, languageCode);
};

// shortcut: dipakai server untuk Laporan Koreksi tanpa jeda simulasi; ganti dengan /api/ai/correct.
export function correctWithSimulatedRules(
  sentence: string,
  languageCode: LanguageCode,
): Correction {
  return applyCorrectionRules(sentence, SIMULATED_RULES[languageCode]);
}
