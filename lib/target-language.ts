import type { Learner, TargetLanguage } from "@/lib/db/learning";
import { LANGUAGE_CODES, type LanguageCode } from "@/lib/languages";
import { getLevelProgress } from "@/lib/xp";

export const LANGUAGE_PARAM = "bahasa";

/**
 * Bahasa Aktif untuk halaman: bahasa dari alamat, lalu Bahasa Aktif yang tersimpan, lalu Bahasa Target pertama.
 * Kode dari alamat atau yang tersimpan hanya dipakai bila memang salah satu Bahasa Target Akun.
 */
export function getActiveTargetLanguage(
  learner: Learner,
  requestedCode: string | string[] | undefined,
): TargetLanguage {
  const findTarget = (code: string | string[] | null | undefined) =>
    learner.targetLanguages.find((language) => language.code === code);
  return (
    findTarget(requestedCode) ??
    findTarget(learner.savedActiveLanguageCode) ??
    learner.targetLanguages[0]
  );
}

// Pemain yang masuk Room lewat kode bisa saja belum menjadikan bahasa Room sebagai Bahasa Target.
export function getLanguageLevel(
  learner: Learner,
  languageCode: string,
): number {
  const language = learner.targetLanguages.find(
    ({ code }) => code === languageCode,
  );
  return getLevelProgress(language?.xp ?? 0).level;
}

/** Alamat halaman dengan Bahasa Target tertentu, sambil membawa parameter lain seperti mode belajar. */
export function buildLanguageHref(
  basePath: string,
  languageCode: string,
  extraParams: Record<string, string> = {},
): string {
  return `${basePath}?${new URLSearchParams({ [LANGUAGE_PARAM]: languageCode, ...extraParams })}`;
}

/** Masih ada bahasa Materi Lengkap yang belum menjadi Bahasa Target Akun. */
export function canAddTargetLanguage(ownedCodes: LanguageCode[]): boolean {
  return LANGUAGE_CODES.some((code) => !ownedCodes.includes(code));
}
