import { getUnits, type Learner } from "@/lib/db/learning";
import { getLevelProgress } from "@/lib/xp";
import {
  countCompletedUnits,
  isGameUnlocked,
  REQUIRED_COMPLETED_UNITS,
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
      const completedUnits = countCompletedUnits(await getUnits(code));
      return {
        code,
        level: getLevelProgress(xp).level,
        lockedRequirement: isGameUnlocked("roleplay", completedUnits)
          ? null
          : REQUIRED_COMPLETED_UNITS.roleplay,
      };
    }),
  );
  return buildRoleplayLanguageOptions(learned);
}
