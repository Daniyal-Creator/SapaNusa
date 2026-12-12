import type { LanguageCode } from "@/lib/languages";
import { learningModeParams } from "@/lib/learning-mode";
import { LANGUAGE_PARAM } from "@/lib/target-language";

export const AKSARA_LESSON_BASE_PATH = "/belajar/aksara";
// Membuka modal Papan Tulis Aksara langsung saat halaman jalur dimuat.
export const AKSARA_BOARD_PARAM = "papan";
export const AKSARA_BOARD_OPEN_VALUE = "buka";

export function buildAksaraPathHref(languageCode: LanguageCode) {
  return `/belajar?${new URLSearchParams({
    [LANGUAGE_PARAM]: languageCode,
    ...learningModeParams("aksara"),
  })}`;
}

export function buildAksaraBoardHref(languageCode: LanguageCode) {
  return `${buildAksaraPathHref(languageCode)}&${new URLSearchParams({ [AKSARA_BOARD_PARAM]: AKSARA_BOARD_OPEN_VALUE })}`;
}
