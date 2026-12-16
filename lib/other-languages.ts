import { findRegionalLanguageName } from "@/lib/regions/regional-language-names";
import {
  MAX_OTHER_LANGUAGES,
  SPOKEN_LANGUAGE_NAMES,
  type FluencyLevel,
  type OtherLanguage,
} from "@/lib/validators/onboarding";

const LISTED_NAMES = Object.values(SPOKEN_LANGUAGE_NAMES).map((name) =>
  name.toLowerCase(),
);
// Orang sering menulis "Bahasa Gayo"; awalannya dibuang sebelum dicocokkan.
const LANGUAGE_PREFIX = /^bahasa\s+/i;

export function normalizeLanguageName(name: string): string {
  return name.trim().replace(/\s+/g, " ").replace(LANGUAGE_PREFIX, "");
}

export function isOtherLanguageLimitReached(
  languages: OtherLanguage[],
): boolean {
  return languages.length >= MAX_OTHER_LANGUAGES;
}

export type AddOtherLanguageResult =
  | { ok: true; languages: OtherLanguage[] }
  | { ok: false; reason: "empty" | "unknown" | "duplicate" | "full" };

/**
 * Menambah bahasa daerah yang benar-benar ada di daftar dan belum dipilih, termasuk bahasa
 * yang sudah punya tombol sendiri.
 */
export function addOtherLanguage(
  languages: OtherLanguage[],
  rawName: string,
  fluency: FluencyLevel,
): AddOtherLanguageResult {
  const typedName = normalizeLanguageName(rawName);
  if (!typedName) return { ok: false, reason: "empty" };
  if (isOtherLanguageLimitReached(languages)) {
    return { ok: false, reason: "full" };
  }
  const key = typedName.toLowerCase();
  const isDuplicate =
    LISTED_NAMES.includes(key) ||
    languages.some((language) => language.name.toLowerCase() === key);
  if (isDuplicate) return { ok: false, reason: "duplicate" };
  const name = findRegionalLanguageName(typedName);
  if (!name) return { ok: false, reason: "unknown" };
  return { ok: true, languages: [...languages, { name, fluency }] };
}
