import { z } from "zod";

export const MISTAKE_TYPES = ["vocabulary", "grammar", "politeness"] as const;
export type MistakeType = (typeof MISTAKE_TYPES)[number];

// Bentuk keluaran generateObject di /api/ai/correct (tech-spec 2.9), divalidasi sebelum ditampilkan.
export const correctionSchema = z.object({
  learnerSentence: z.string(),
  mistakes: z.array(
    z.object({
      word: z.string(),
      correction: z.string(),
      explanation: z.string(),
      // politeness = kesalahan tingkat tutur, misalnya ngoko kepada orang yang lebih tua.
      type: z.enum(MISTAKE_TYPES),
    }),
  ),
  correctedSentence: z.string(),
});

export type Correction = z.infer<typeof correctionSchema>;
export type CorrectionRule = Correction["mistakes"][number];

const WORD_PATTERN = /[\p{L}']+/gu;

// "Aku" di awal kalimat dikoreksi menjadi "Kula", bukan "kula".
function matchCapital(original: string, replacement: string): string {
  const startsUpper = original[0] !== original[0].toLowerCase();
  return startsUpper
    ? replacement[0].toUpperCase() + replacement.slice(1)
    : replacement;
}

// Mencocokkan kata utuh tanpa peduli huruf besar, lalu mengganti semuanya agar versi benar konsisten.
export function applyCorrectionRules(
  sentence: string,
  rules: CorrectionRule[],
): Correction {
  const ruleByWord = new Map(
    rules.map((rule) => [rule.word.toLowerCase(), rule]),
  );
  const mistakes: CorrectionRule[] = [];

  const correctedSentence = sentence.replace(WORD_PATTERN, (word) => {
    const rule = ruleByWord.get(word.toLowerCase());
    if (!rule) return word;
    if (!mistakes.includes(rule)) mistakes.push(rule);
    return matchCapital(word, rule.correction);
  });

  return { learnerSentence: sentence, mistakes, correctedSentence };
}
