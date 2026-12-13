import { z } from "zod";
import {
  explanationTextSchema,
  requiredTextSchema,
} from "./lesson-explanation";

// Batas bawah 1 untuk Pelajaran yang aksara terkumpulnya belum cukup untuk dua kata; tes menjaga Pelajaran lain tetap punya minimal 2 contoh.
const MIN_EXAMPLES = 1;
const MAX_EXAMPLES = 3;

export const aksaraExplanationSchema = z.object({
  text: explanationTextSchema,
  examples: z
    .array(
      z.object({
        latin: requiredTextSchema,
        meaning: requiredTextSchema,
        aksara: requiredTextSchema,
      }),
    )
    .min(MIN_EXAMPLES)
    .max(MAX_EXAMPLES),
  note: requiredTextSchema.optional(),
});

export type AksaraExplanation = z.infer<typeof aksaraExplanationSchema>;
