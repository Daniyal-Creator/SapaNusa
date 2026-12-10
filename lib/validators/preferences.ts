import { z } from "zod";
import { languageCodeSchema } from "@/lib/languages";
import { nusaVoiceSchema } from "@/lib/nusa-voice";

// Baju adat Nusa mengikuti bahasa Materi Lengkap (Jawa dan Sunda).
export const preferencesSchema = z.object({
  nusaOutfit: languageCodeSchema,
  nusaVoice: nusaVoiceSchema,
  isCameraOffAtStart: z.boolean(),
  hasMascotEffects: z.boolean(),
});

export type Preferences = z.infer<typeof preferencesSchema>;

export const preferencesPatchSchema = preferencesSchema.partial();
