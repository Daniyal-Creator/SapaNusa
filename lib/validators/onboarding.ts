import { z } from "zod";
import { languageCodeSchema } from "@/lib/languages";
import { nicknameSchema } from "@/lib/validators/account";
import { INDONESIAN_PROVINCES } from "@/lib/regions/provinces";
import { listRegencies } from "@/lib/regions/regencies";
import { findRegionalLanguageName } from "@/lib/regions/regional-language-names";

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
  ace: "Aceh",
  ljp: "Lampung",
  sas: "Sasak",
} as const;

export type SpokenLanguageCode = keyof typeof SPOKEN_LANGUAGE_NAMES;

export const FLUENCY_LEVELS = ["beginner", "conversational", "fluent"] as const;
export type FluencyLevel = (typeof FLUENCY_LEVELS)[number];

const MAX_OTHER_LANGUAGE_LENGTH = 40;
export const MAX_OTHER_LANGUAGES = 5;

export const originSchema = z
  .object({
    province: z.enum(INDONESIAN_PROVINCES, { error: "Pilih provinsi asalmu." }),
    regency: z.string({ error: "Pilih kabupaten atau kota asalmu." }),
  })
  .refine(
    ({ province, regency }) => listRegencies(province).includes(regency),
    {
      path: ["regency"],
      error: "Pilih kabupaten atau kota asalmu.",
    },
  );

const spokenLanguageSchema = z.object({
  code: z.enum(
    Object.keys(SPOKEN_LANGUAGE_NAMES) as [
      SpokenLanguageCode,
      ...SpokenLanguageCode[],
    ],
  ),
  fluency: z.enum(FLUENCY_LEVELS),
});

const otherLanguageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Tulis nama bahasanya." })
    .max(MAX_OTHER_LANGUAGE_LENGTH, {
      error: `Maksimal ${MAX_OTHER_LANGUAGE_LENGTH} karakter.`,
    })
    // Nama dari perangkat tidak dipercaya: hanya bahasa daerah yang ada di daftar yang disimpan,
    // dengan ejaan baku dari daftar itu.
    .transform((name, context) => {
      const knownName = findRegionalLanguageName(name);
      if (knownName) return knownName;
      context.addIssue({
        code: "custom",
        message: "Bahasa ini belum dikenal.",
      });
      return z.NEVER;
    }),
  fluency: z.enum(FLUENCY_LEVELS),
});

function hasUniqueKeys(keys: string[]) {
  return new Set(keys).size === keys.length;
}

export const onboardingSchema = originSchema.safeExtend({
  spokenLanguages: z
    .array(spokenLanguageSchema)
    .refine((languages) => hasUniqueKeys(languages.map(({ code }) => code)), {
      error: "Setiap bahasa hanya boleh dipilih sekali.",
    }),
  otherLanguages: z
    .array(otherLanguageSchema)
    .max(MAX_OTHER_LANGUAGES)
    .refine(
      (languages) =>
        hasUniqueKeys(languages.map(({ name }) => name.toLowerCase())),
      { error: "Setiap bahasa hanya boleh dipilih sekali." },
    ),
  targetLanguage: z.enum(languageCodeSchema.options, {
    error: "Pilih bahasa yang ingin dipelajari.",
  }),
  // Hanya dikirim Akun dengan Cara Masuk Google, yang namanya diambil otomatis dari Google.
  nickname: nicknameSchema.optional(),
});

export type OriginInput = z.infer<typeof originSchema>;
export type SpokenLanguage = z.infer<typeof spokenLanguageSchema>;
export type OtherLanguage = z.infer<typeof otherLanguageSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
