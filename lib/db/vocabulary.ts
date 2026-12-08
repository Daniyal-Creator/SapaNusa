import type { LanguageCode } from "@/lib/languages";
import { VOCABULARY } from "./fixtures";

export type VocabularyEntry = {
  word: string;
  indonesianMeaning: string;
};

// Kosakata tetap di kode (ADR 0001).
export async function getVocabulary(
  languageCode: LanguageCode,
): Promise<VocabularyEntry[]> {
  return VOCABULARY[languageCode];
}
