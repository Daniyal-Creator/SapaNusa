import type { Unit } from "@/lib/db/learning";
import { getLevelProgress, getLevelUp, type LessonReward } from "@/lib/xp";
import {
  getBadgeTier,
  getBadgeUpgrade,
  getNextBadgeTier,
  type BadgeTierId,
} from "./badges";

export type UnitTestSummary = {
  unitOrder: number;
  unitTitle: string;
};

export type Achievement =
  | { kind: "level"; level: number }
  | { kind: "badge"; tierId: BadgeTierId }
  | ({ kind: "unitTest" } & UnitTestSummary);

type LessonAchievementInput = {
  currentXp: number;
  reward: LessonReward;
  /** Diisi bila pelajaran yang baru selesai adalah Tes Unit. */
  unitTest: UnitTestSummary | null;
};

// Tes Unit hanya dirayakan saat pertama lulus (saat XP-nya diberikan), agar mengulang tes tidak memunculkan kartu yang sama.
export function getLessonAchievements({
  currentXp,
  reward,
  unitTest,
}: LessonAchievementInput): Achievement[] {
  const earnedXp = reward.xp.total;
  const newLevel = getLevelUp(currentXp, earnedXp);
  const newBadge = getBadgeUpgrade(currentXp, earnedXp);
  const isFirstUnitTestPass =
    unitTest !== null && reward.isPassed && earnedXp > 0;

  return [
    ...(isFirstUnitTestPass
      ? [{ kind: "unitTest" as const, ...unitTest }]
      : []),
    ...(newLevel !== null ? [{ kind: "level" as const, level: newLevel }] : []),
    ...(newBadge ? [{ kind: "badge" as const, tierId: newBadge.id }] : []),
  ];
}

export type NextBadgeProgress = {
  tierId: BadgeTierId;
  xpNeeded: number;
};

export type LanguageAchievements = {
  level: Achievement;
  badge: Achievement | null;
  nextBadge: NextBadgeProgress | null;
};

/** Pencapaian yang sedang dimiliki untuk satu bahasa, untuk ditampilkan dan dibagikan dari profil. */
export function getLanguageAchievements(
  languageXp: number,
): LanguageAchievements {
  const badgeTier = getBadgeTier(languageXp);
  const nextBadgeTier = getNextBadgeTier(languageXp);

  return {
    level: { kind: "level", level: getLevelProgress(languageXp).level },
    badge: badgeTier && { kind: "badge", tierId: badgeTier.id },
    nextBadge: nextBadgeTier && {
      tierId: nextBadgeTier.id,
      xpNeeded: nextBadgeTier.minXp - languageXp,
    },
  };
}

/** Kunci stabil sebuah pencapaian, dipakai sebagai key React dan nama file gambar. */
export function getAchievementKey(achievement: Achievement): string {
  switch (achievement.kind) {
    case "level":
      return `level-${achievement.level}`;
    case "badge":
      return `lencana-${achievement.tierId}`;
    case "unitTest":
      return `tes-unit-${achievement.unitOrder}`;
  }
}

export type PassedUnitTest = UnitTestSummary & {
  unitId: string;
};

/** Tes Unit yang sudah lulus; Tes Unit selalu pelajaran terakhir dalam unitnya. */
export function getPassedUnitTests(units: Unit[]): PassedUnitTest[] {
  return units
    .filter((unit) => unit.lessons.at(-1)?.isCompleted)
    .map((unit) => ({
      unitId: unit.id,
      unitOrder: unit.order,
      unitTitle: unit.title,
    }));
}
