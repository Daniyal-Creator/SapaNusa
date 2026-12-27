import { getLearner, getUnits, type Learner } from "@/lib/db/learning";
import type { LanguageCode } from "@/lib/languages";
import { getLevelProgress } from "@/lib/xp";
import { countCompletedLessons, isGameUnlocked } from "./game-gates";

export type RoleplayAccess =
  { isUnlocked: true; learner: Learner; level: number } | { isUnlocked: false };

// Alamat sesi bisa diketik langsung, jadi syarat Pelajaran diperiksa lagi sebelum sesi dibuka.
export async function getRoleplayAccess(
  languageCode: LanguageCode,
): Promise<RoleplayAccess> {
  const learner = await getLearner();
  const targetLanguage = learner.targetLanguages.find(
    ({ code }) => code === languageCode,
  );
  const completedLessons = countCompletedLessons(await getUnits(languageCode));
  if (!targetLanguage || !isGameUnlocked("roleplay", completedLessons)) {
    return { isUnlocked: false };
  }
  return {
    isUnlocked: true,
    learner,
    level: getLevelProgress(targetLanguage.xp).level,
  };
}
