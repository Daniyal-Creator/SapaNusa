import { getUnits, type Learner } from "@/lib/db/learning";
import { getLevelProgress } from "@/lib/xp";
import {
  countCompletedLessons,
  isGameUnlocked,
  REQUIRED_COMPLETED_LESSONS,
} from "./game-gates";
import {
  buildRoleplayLanguageOptions,
  type RoleplayLanguageOption,
} from "./roleplay-lobby";

// Isi pop up Pilih Bahasa di Ruang Tunggu Ruang Peran: semua bahasa, dengan status terbuka atau terkunci untuk pemain ini.
export async function getRoleplayLanguageOptions(
  learner: Learner,
): Promise<RoleplayLanguageOption[]> {
  const learned = await Promise.all(
    learner.targetLanguages.map(async ({ code, xp }) => {
      const completedLessons = countCompletedLessons(await getUnits(code));
      return {
        code,
        level: getLevelProgress(xp).level,
        lockedRequirement: isGameUnlocked("roleplay", completedLessons)
          ? null
          : REQUIRED_COMPLETED_LESSONS.roleplay,
      };
    }),
  );
  return buildRoleplayLanguageOptions(learned);
}
