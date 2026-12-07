import { getLearner, getUnits, type Learner } from "@/lib/db/learning";
import type { LanguageCode } from "@/lib/languages";
import { getLevelProgress } from "@/lib/xp";
import { countCompletedUnits, isGameUnlocked } from "./game-gates";

export type RoleplayAccess =
  { isUnlocked: true; learner: Learner; level: number } | { isUnlocked: false };

// Alamat sesi bisa diketik langsung, jadi syarat Unit diperiksa lagi sebelum sesi dibuka.
export async function getRoleplayAccess(
  languageCode: LanguageCode,
): Promise<RoleplayAccess> {
  const learner = await getLearner();
  const targetLanguage = learner.targetLanguages.find(
    ({ code }) => code === languageCode,
  );
  const completedUnits = countCompletedUnits(await getUnits(languageCode));
  if (!targetLanguage || !isGameUnlocked("roleplay", completedUnits)) {
    return { isUnlocked: false };
  }
  return {
    isUnlocked: true,
    learner,
    level: getLevelProgress(targetLanguage.xp).level,
  };
}
