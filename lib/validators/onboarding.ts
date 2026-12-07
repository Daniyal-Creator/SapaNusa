import { z } from "zod";
import { LANGUAGE_CODES, type LanguageCode } from "@/lib/languages";

export const INDONESIAN_PROVINCES = [
  "Aceh",
  "Sumatera Utara",
  "Sumatera Barat",
  "Riau",
  "Kepulauan Riau",
  "Jambi",
  "Bengkulu",
  "Sumatera Selatan",
  "Kepulauan Bangka Belitung",
  "Lampung",
  "Banten",
  "DKI Jakarta",
  "Jawa Barat",
  "Jawa Tengah",
  "DI Yogyakarta",
  "Jawa Timur",
  "Bali",
  "Nusa Tenggara Barat",
  "Nusa Tenggara Timur",
  "Kalimantan Barat",
  "Kalimantan Tengah",
  "Kalimantan Selatan",
  "Kalimantan Timur",
  "Kalimantan Utara",
  "Sulawesi Utara",
  "Gorontalo",
  "Sulawesi Tengah",
  "Sulawesi Barat",
  "Sulawesi Selatan",
  "Sulawesi Tenggara",
  "Maluku",
  "Maluku Utara",
  "Papua Barat",
  "Papua Barat Daya",
  "Papua",
  "Papua Tengah",
  "Papua Pegunungan",
  "Papua Selatan",
] as const;

// Kode ISO 639 agar cocok dengan kolom bahasa di database nanti.
export const SPOKEN_LANGUAGE_NAMES = {
  jv: "Jawa",
  su: "Sunda",
  mad: "Madura",
  min: "Minang",
  btk: "Batak",
  bug: "Bugis",
  ban: "Bali",
  bjn: "Banjar",
  bew: "Betawi",
  ms: "Melayu",
} as const;

export type SpokenLanguageCode = keyof typeof SPOKEN_LANGUAGE_NAMES;

export const FLUENCY_LEVELS = ["beginner", "conversational", "fluent"] as const;
export type FluencyLevel = (typeof FLUENCY_LEVELS)[number];

const MIN_REGENCY_LENGTH = 3;
const MAX_REGENCY_LENGTH = 60;

export const originSchema = z.object({
  province: z.enum(INDONESIAN_PROVINCES, { error: "Pilih provinsi asalmu." }),
  regency: z
    .string()
    .trim()
    .min(MIN_REGENCY_LENGTH, { error: "Tulis kabupaten atau kota asalmu." })
    .max(MAX_REGENCY_LENGTH, {
      error: `Maksimal ${MAX_REGENCY_LENGTH} karakter.`,
    }),
});

const spokenLanguageSchema = z.object({
  code: z.enum(
    Object.keys(SPOKEN_LANGUAGE_NAMES) as [
      SpokenLanguageCode,
      ...SpokenLanguageCode[],
    ],
  ),
  fluency: z.enum(FLUENCY_LEVELS),
});

export const onboardingSchema = originSchema.extend({
  spokenLanguages: z
    .array(spokenLanguageSchema)
    .refine(
      (languages) =>
        new Set(languages.map(({ code }) => code)).size === languages.length,
      { error: "Setiap bahasa hanya boleh dipilih sekali." },
    ),
  targetLanguage: z.enum(LANGUAGE_CODES as [LanguageCode, ...LanguageCode[]], {
    error: "Pilih bahasa yang ingin dipelajari.",
  }),
});

export type OriginInput = z.infer<typeof originSchema>;
export type SpokenLanguage = z.infer<typeof spokenLanguageSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
