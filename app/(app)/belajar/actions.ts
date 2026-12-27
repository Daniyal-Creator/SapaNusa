"use server";

import { revalidatePath } from "next/cache";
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
    const isSaved = await saveActiveLanguage(learner.id, parsed.data);
    // Belajar dan Main yang sudah pernah dibuka bisa masih tersimpan di cache router; dibuang agar ikut bahasa terbaru.
    if (isSaved) revalidatePath("/", "layout");
    return isSaved;
  } catch {
    return false;
  }
}
