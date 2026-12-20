import { z } from "zod";
import { toNormalizedWords } from "@/lib/speech/compare";
import { mistakeSchema, type Correction } from "./correction";
import { TUTOR_VERDICTS, type TutorTurnKind } from "./practice-session";

// Jawaban sepanjang ini sudah cukup untuk satu Tugas Bicara, jadi tidak pernah dianggap terlalu pendek.
export const MIN_ANSWER_WORDS = 3;

// Satu giliran Nusa cukup beberapa kalimat pendek agar cepat terdengar dan hemat kredit suara.
const MAX_SPOKEN_LINES = 5;

export const NUSA_FLOURISHES = ["none", "laugh", "wink", "surprised"] as const;
export type NusaFlourish = (typeof NUSA_FLOURISHES)[number];

export const spokenLineSchema = z.object({
  text: z.string().trim().min(1),
  // Bahasa Indonesia untuk obrolan dan penjelasan, bahasa daerah untuk Tugas Bicara dan Contoh Benar.
  language: z.enum(["indonesian", "regional"]),
  isSlow: z.boolean(),
});
export type SpokenLine = z.infer<typeof spokenLineSchema>;

// Keluaran AI untuk satu giliran Nusa (ADR 0008). Semua kolom wajib agar cocok dengan json_schema ketat.
// Urutan kolom disengaja: model memutuskan koreksi dulu, baru menulis kalimat yang diucapkan sesuai keputusan itu.
export const tutorTurnOutputSchema = z.object({
  // Pemeriksaan singkat sebelum verdict agar model menimbang dulu baru memutuskan; tidak pernah diucapkan.
  review: z.string(),
  verdict: z.enum(TUTOR_VERDICTS).nullable(),
  // Diurutkan dari yang terpenting; hanya dua yang pertama dibahas lewat suara.
  mistakes: z.array(mistakeSchema),
  correctSentence: z.string().nullable(),
  focusWords: z.array(z.string()),
  lines: z.array(spokenLineSchema).min(1).max(MAX_SPOKEN_LINES),
  task: z.string().nullable(),
  flourish: z.enum(NUSA_FLOURISHES),
});
export type TutorTurnOutput = z.infer<typeof tutorTurnOutputSchema>;

type PartialTurn = { lines?: unknown[] };

// Kalimat terakhir mungkin masih ditulis model, jadi hanya kalimat sebelum itu yang sudah pasti utuh.
export function findFinishedLines(
  partial: PartialTurn,
  sentCount: number,
): SpokenLine[] {
  const finished = (partial.lines ?? []).slice(sentCount, -1);
  return finished.flatMap((line) => {
    const parsed = spokenLineSchema.safeParse(line);
    return parsed.success ? [parsed.data] : [];
  });
}

// Kalimat yang dibacakan sekaligus dapat intonasi yang menyambung; kalimat pelan tetap terpisah agar kecepatannya terjaga.
export function mergeSameSpeedLines(lines: SpokenLine[]): SpokenLine[] {
  return lines.reduce<SpokenLine[]>((merged, line) => {
    const previous = merged.at(-1);
    if (previous?.isSlow !== line.isSlow) return [...merged, line];
    return [
      ...merged.slice(0, -1),
      { ...previous, text: `${previous.text} ${line.text}` },
    ];
  }, []);
}

// Kalimat di kartu layar harus terdengar juga; model kadang hanya menulisnya di kolom tanpa mengucapkannya.
export function isAlreadySpoken(lines: SpokenLine[], text: string): boolean {
  const target = toNormalizedWords(text).join(" ");
  return lines.some((line) =>
    ` ${toNormalizedWords(line.text).join(" ")} `.includes(` ${target} `),
  );
}

// Kartu soal memuat pertanyaan bahasa daerah yang baru diucapkan Nusa, agar yang dibaca sama dengan yang didengar.
export function pickTaskText({ lines, task }: TutorTurnOutput): string {
  const question = lines.findLast(({ language }) => language === "regional");
  return question?.text ?? task ?? lines.at(-1)?.text ?? "";
}

// Contoh Benar dan kartu soal selalu ikut dibacakan Nusa, walau model lupa menaruhnya di lines.
export function findUnspokenCardLine(
  turn: TutorTurnKind,
  output: TutorTurnOutput,
): SpokenLine | null {
  const cardLine = findCardLine(turn, output);
  return cardLine && !isAlreadySpoken(output.lines, cardLine.text)
    ? cardLine
    : null;
}

function findCardLine(
  turn: TutorTurnKind,
  output: TutorTurnOutput,
): SpokenLine | null {
  if (turn === "closing") return null;
  if (turn === "answer") {
    return output.correctSentence
      ? { text: output.correctSentence, language: "regional", isSlow: true }
      : null;
  }
  return { text: pickTaskText(output), language: "regional", isSlow: false };
}

function settleVerdict(
  { verdict, mistakes }: TutorTurnOutput,
  learnerText: string,
): TutorTurnOutput["verdict"] {
  const wordCount = learnerText.split(/\s+/).filter(Boolean).length;
  if (verdict === "too-short" && wordCount >= MIN_ANSWER_WORDS) {
    return mistakes.length === 0 ? "correct" : "needs-fix";
  }
  return verdict;
}

// Contoh Benar diucapkan sebagai kalimat daerah yang pelan, jadi kalimat itu bisa menggantikan kolom yang lupa diisi.
function findSpokenExample(lines: SpokenLine[]): string | null {
  const example = lines.findLast(
    ({ language, isSlow }) => language === "regional" && isSlow,
  );
  return example?.text ?? null;
}

// Model kecil kadang melanggar aturan giliran; aturan yang bisa dihitung ditegakkan di sini.
export function settleTurn(
  output: TutorTurnOutput,
  learnerText: string,
): TutorTurnOutput {
  return {
    ...output,
    verdict: settleVerdict(output, learnerText),
    correctSentence: output.correctSentence ?? findSpokenExample(output.lines),
  };
}

export function toAnswerCorrections(
  output: Pick<TutorTurnOutput, "mistakes" | "correctSentence">,
  learnerSentence: string,
): Correction[] {
  if (output.mistakes.length === 0) return [];
  return [
    {
      learnerSentence,
      mistakes: output.mistakes,
      correctedSentence: output.correctSentence ?? learnerSentence,
    },
  ];
}

// Isi aliran NDJSON dari /api/ai/tutor-turn: kalimat yang siap diucapkan, lalu hasil lengkap atau galat.
export const tutorTurnEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("line"), line: spokenLineSchema }),
  z.object({ type: z.literal("result"), output: tutorTurnOutputSchema }),
  z.object({ type: z.literal("error") }),
]);
export type TutorTurnEvent = z.infer<typeof tutorTurnEventSchema>;

// Potongan aliran bisa berhenti di tengah baris, jadi sisa yang belum diakhiri baris baru disimpan untuk potongan berikutnya.
export function takeCompleteLines(buffer: string): {
  lines: string[];
  rest: string;
} {
  const parts = buffer.split("\n");
  const rest = parts.pop() ?? "";
  return { lines: parts.filter((line) => line.trim() !== ""), rest };
}
