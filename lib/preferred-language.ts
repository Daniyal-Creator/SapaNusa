import { z } from "zod";
import {
  REGIONAL_LANGUAGES,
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
