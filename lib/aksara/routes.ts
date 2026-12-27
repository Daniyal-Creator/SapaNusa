import type { LanguageCode } from "@/lib/languages";
import { learningModeParams } from "@/lib/learning-mode";
import { LANGUAGE_PARAM } from "@/lib/target-language";

export const AKSARA_LESSON_BASE_PATH = "/belajar/aksara";

export function buildAksaraPathHref(languageCode: LanguageCode) {
  return `/belajar?${new URLSearchParams({
    [LANGUAGE_PARAM]: languageCode,
    ...learningModeParams("aksara"),
  })}`;
}
