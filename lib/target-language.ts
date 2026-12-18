import type { Learner, TargetLanguage } from "@/lib/db/learning";
import { getLevelProgress } from "@/lib/xp";

export const LANGUAGE_PARAM = "bahasa";

// Kode dari URL hanya dipakai bila memang salah satu Bahasa Target pengguna.
export function getActiveTargetLanguage(
  learner: Learner,
  requestedCode: string | string[] | undefined,
): TargetLanguage {
  return (
    learner.targetLanguages.find(
      (language) => language.code === requestedCode,
    ) ?? learner.targetLanguages[0]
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
