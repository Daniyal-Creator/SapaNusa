import type { LanguageCode } from "@/lib/languages";
import { VOCABULARY } from "./fixtures";

export type VocabularyEntry = {
  word: string;
  indonesianMeaning: string;
};

// shortcut: membaca data contoh, ganti dengan query Drizzle saat backend dipasang.
export async function getVocabulary(
  languageCode: LanguageCode,
): Promise<VocabularyEntry[]> {
  return VOCABULARY[languageCode];
}
