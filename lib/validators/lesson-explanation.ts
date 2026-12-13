import { z } from "zod";

const MIN_EXPLANATION_SENTENCES = 2;
const MAX_EXPLANATION_SENTENCES = 4;
// Batas ini menjaga teks penjelasan muat satu layar 360 px bersama awal tabel kosakata.
const MAX_EXPLANATION_WORDS = 60;

export const requiredTextSchema = z.string().trim().min(1);

// Tanda baca hanya mengakhiri kalimat bila diikuti huruf kapital atau akhir teks, jadi "damang? dipakai" tetap satu kalimat.
function countSentences(paragraph: string) {
  return paragraph
    .split(/[.!?]+(?=\s+[A-Z]|\s*$)/)
    .filter((part) => part.trim()).length;
}

function countWords(paragraph: string) {
  return paragraph.split(/\s+/).filter(Boolean).length;
}

export const explanationTextSchema = requiredTextSchema
  .refine(
    (paragraph) => {
      const sentenceCount = countSentences(paragraph);
      return (
        sentenceCount >= MIN_EXPLANATION_SENTENCES &&
        sentenceCount <= MAX_EXPLANATION_SENTENCES
      );
    },
    {
      error: `Teks penjelasan harus ${MIN_EXPLANATION_SENTENCES} sampai ${MAX_EXPLANATION_SENTENCES} kalimat.`,
    },
  )
  .refine((paragraph) => countWords(paragraph) <= MAX_EXPLANATION_WORDS, {
    error: `Teks penjelasan paling banyak ${MAX_EXPLANATION_WORDS} kata.`,
  });

export const lessonExplanationSchema = z.object({
  explanation: explanationTextSchema,
  words: z
    .array(z.object({ word: requiredTextSchema, meaning: requiredTextSchema }))
    .min(1),
  example: z.object({
    sentence: requiredTextSchema,
    translation: requiredTextSchema,
  }),
  note: requiredTextSchema.optional(),
});

export type LessonExplanation = z.infer<typeof lessonExplanationSchema>;
