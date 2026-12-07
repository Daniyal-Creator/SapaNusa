import { z } from "zod";
import { LANGUAGE_CODES, type LanguageCode } from "@/lib/languages";

// Baju adat Nusa mengikuti bahasa Mode Lengkap (Jawa dan Sunda).
export const preferencesSchema = z.object({
  nusaOutfit: z.enum(LANGUAGE_CODES as [LanguageCode, ...LanguageCode[]]),
  isCameraOffAtStart: z.boolean(),
  hasMascotEffects: z.boolean(),
});

export type Preferences = z.infer<typeof preferencesSchema>;

export const preferencesPatchSchema = preferencesSchema.partial();
