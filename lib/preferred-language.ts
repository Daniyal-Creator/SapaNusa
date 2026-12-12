import { z } from "zod";
import {
  FULL_MODE_LANGUAGES,
  REGIONAL_LANGUAGES,
  type FullModeLanguage,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";

const regionalCodeSchema = z.enum(
  REGIONAL_LANGUAGES.map(({ code }) => code) as [string, ...string[]],
);

/** Nilai dari URL atau form tidak bisa dipercaya, jadi kode dicek dulu dengan Zod. */
export function findPreferredLanguage(value: unknown): RegionalLanguage | null {
  const parsed = regionalCodeSchema.safeParse(value);
  if (!parsed.success) return null;
  return REGIONAL_LANGUAGES.find(({ code }) => code === parsed.data) ?? null;
}

/** Hanya bahasa Materi Lengkap yang bisa langsung jadi Bahasa Target. */
export function findPreferredFullLanguage(
  value: unknown,
): FullModeLanguage | null {
  const language = findPreferredLanguage(value);
  return (
    FULL_MODE_LANGUAGES.find(({ code }) => code === language?.code) ?? null
  );
}
