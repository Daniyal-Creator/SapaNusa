import { z } from "zod";
import { toNormalizedWords } from "@/lib/speech/compare";

export const MISTAKE_TYPES = ["vocabulary", "grammar", "politeness"] as const;
export type MistakeType = (typeof MISTAKE_TYPES)[number];

// Bentuk keluaran generateObject di lib/ai/correct.ts (tech-spec 2.9), divalidasi sebelum ditampilkan.
export const mistakeSchema = z.object({
  word: z.string(),
  correction: z.string(),
  explanation: z.string(),
  // politeness = kesalahan tingkat tutur, misalnya ngoko kepada orang yang lebih tua.
  type: z.enum(MISTAKE_TYPES),
});

export const correctionSchema = z.object({
  learnerSentence: z.string(),
  mistakes: z.array(mistakeSchema),
  correctedSentence: z.string(),
});

export type Correction = z.infer<typeof correctionSchema>;
// Model bisa mengubah huruf atau melewatkan kalimat, jadi kalimat pelajar selalu diambil dari aslinya,
// dan kalimat tanpa pasangan dianggap benar.
export function alignCorrections(
  sentences: string[],
  corrections: Correction[],
): Correction[] {
  return sentences.map((sentence, index) => {
    const correction = corrections[index];
    return correction
      ? { ...correction, learnerSentence: sentence }
      : {
          learnerSentence: sentence,
          mistakes: [],
          correctedSentence: sentence,
        };
  });
}

// AI kadang menemukan kesalahan tanpa menulis kalimat perbaikannya; kalimat pelajar yang sama tidak layak disebut versi lebih pas.
export function hasCorrectedVersion({
  learnerSentence,
  correctedSentence,
}: Correction): boolean {
  return (
    toNormalizedWords(correctedSentence).join(" ") !==
    toNormalizedWords(learnerSentence).join(" ")
  );
}
