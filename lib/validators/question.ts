import { z } from "zod";

export const OPTION_COUNT = 4;
const MIN_ARRANGE_PIECES = 2;
const MAX_ARRANGE_PIECES = 12;

const text = z.string().trim().min(1);

function hasUniqueItems(items: string[]) {
  return new Set(items).size === items.length;
}

function haveSameItems(first: string[], second: string[]) {
  return [...first].sort().join("\n") === [...second].sort().join("\n");
}

const optionsSchema = z
  .array(text)
  .length(OPTION_COUNT)
  .refine(hasUniqueItems, { error: "Pilihan jawaban tidak boleh sama." });

const optionAnswerSchema = z.object({
  optionIndex: z
    .int()
    .min(0)
    .max(OPTION_COUNT - 1),
});

const wordsSchema = z
  .array(text)
  .min(MIN_ARRANGE_PIECES)
  .max(MAX_ARRANGE_PIECES);

const questionBaseSchema = z.object({
  id: text,
  prompt: text,
});

const multipleChoiceSchema = questionBaseSchema.extend({
  type: z.literal("multiple_choice"),
  payload: z.object({
    direction: z.enum(["to-indonesian", "to-regional"]),
    options: optionsSchema,
  }),
  answer: optionAnswerSchema,
});

const arrangeSchema = questionBaseSchema
  .extend({
    type: z.literal("arrange"),
    payload: z.object({ pieces: wordsSchema }),
    answer: z.object({ words: wordsSchema }),
  })
  .refine(
    ({ payload, answer }) => haveSameItems(payload.pieces, answer.words),
    {
      error: "Jawaban harus tersusun dari semua potongan kata.",
    },
  );

const fillBlankSchema = questionBaseSchema
  .extend({
    type: z.literal("fill_blank"),
    payload: z.object({
      before: z.string().trim(),
      after: z.string().trim(),
      options: optionsSchema,
    }),
    answer: optionAnswerSchema,
  })
  .refine(({ payload }) => payload.before !== "" || payload.after !== "", {
    error: "Kalimat harus punya kata selain bagian yang dikosongkan.",
  });

// Kalimat target ada di prompt. Benar atau salahnya dinilai dari transkrip, bukan dari jawaban tersimpan.
const speakSchema = questionBaseSchema.extend({
  type: z.literal("speak"),
  payload: z.object({ translation: text }),
  answer: z.null(),
});

export const questionSchema = z.discriminatedUnion("type", [
  multipleChoiceSchema,
  arrangeSchema,
  fillBlankSchema,
  speakSchema,
]);

export type Question = z.infer<typeof questionSchema>;
export type SpeakQuestion = Extract<Question, { type: "speak" }>;
// Soal yang dijawab dengan mengetuk dan diperiksa lewat tombol Periksa.
export type TapQuestion = Exclude<Question, SpeakQuestion>;
export type Answer = TapQuestion["answer"];
export type MultipleChoiceQuestion = Extract<
  Question,
  { type: "multiple_choice" }
>;
export type ArrangeQuestion = Extract<Question, { type: "arrange" }>;
export type FillBlankQuestion = Extract<Question, { type: "fill_blank" }>;
