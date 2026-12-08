import { z } from "zod";
import { languageCodeSchema } from "@/lib/languages";

// Balasan Nusa dibatasi sekitar 300 karakter, tetapi AI kadang sedikit lebih panjang; batas ini menjaga kredit suara.
export const MAX_SPEECH_CHARACTERS = 400;

export const speechRateSchema = z.enum(["normal", "slow"]);

export type SpeechRate = z.infer<typeof speechRateSchema>;

export const speechRequestSchema = z.object({
  text: z.string().trim().min(1).max(MAX_SPEECH_CHARACTERS),
  languageCode: languageCodeSchema,
  rate: speechRateSchema,
});

export type SpeechRequest = z.infer<typeof speechRequestSchema>;
