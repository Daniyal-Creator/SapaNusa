"use server";

import { getLearner } from "@/lib/db/learning";
import { saveActiveLanguage } from "@/lib/db/target-languages";
import { languageCodeSchema } from "@/lib/languages";

/** Mengingat Bahasa Aktif yang sedang dibuka. False bila kodenya tidak sah atau gagal disimpan. */
export async function rememberActiveLanguage(
  languageCode: unknown,
): Promise<boolean> {
  const parsed = languageCodeSchema.safeParse(languageCode);
  if (!parsed.success) return false;
  const learner = await getLearner();
  try {
    return await saveActiveLanguage(learner.id, parsed.data);
  } catch {
    return false;
  }
}
