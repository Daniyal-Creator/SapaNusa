import type { Learner, TargetLanguage } from "@/lib/db/learning";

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
