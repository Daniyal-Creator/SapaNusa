import {
  MAX_OTHER_LANGUAGES,
  SPOKEN_LANGUAGE_NAMES,
  type FluencyLevel,
  type OtherLanguage,
} from "@/lib/validators/onboarding";

const LISTED_NAMES = Object.values(SPOKEN_LANGUAGE_NAMES).map((name) =>
  name.toLowerCase(),
);

export function normalizeLanguageName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function isOtherLanguageLimitReached(
  languages: OtherLanguage[],
): boolean {
  return languages.length >= MAX_OTHER_LANGUAGES;
}

/**
 * Menambah bahasa yang belum ada di daftar. Nama kosong, nama yang sudah ada
 * (termasuk yang sudah punya tombol sendiri), atau daftar yang penuh diabaikan.
 */
export function addOtherLanguage(
  languages: OtherLanguage[],
  rawName: string,
  fluency: FluencyLevel,
): OtherLanguage[] {
  const name = normalizeLanguageName(rawName);
  const key = name.toLowerCase();
  const isDuplicate =
    LISTED_NAMES.includes(key) ||
    languages.some((language) => language.name.toLowerCase() === key);
  if (!name || isDuplicate || isOtherLanguageLimitReached(languages)) {
    return languages;
  }
  return [...languages, { name, fluency }];
}
