import { UI_TEXT } from "@/lib/ui-text";
import type { Achievement } from "./achievements";

const text = UI_TEXT.achievement;

export type AchievementCopy = {
  /** Label pendek di atas judul kartu, misalnya "Naik Level!". */
  eyebrow: string;
  /** Judul di dalam aplikasi. */
  title: string;
  /** Judul besar di gambar yang dibagikan. */
  cardTitle: string;
  body: string;
};

export function getAchievementCopy(
  achievement: Achievement,
  languageName: string,
): AchievementCopy {
  switch (achievement.kind) {
    case "level":
      return {
        eyebrow: text.level.eyebrow,
        title: text.level.title(achievement.level),
        cardTitle: text.level.cardTitle(achievement.level),
        body: text.level.body(languageName),
      };
    case "badge": {
      const badgeName = text.badgeNames[achievement.tierId];
      return {
        eyebrow: text.badge.eyebrow,
        title: text.badge.title(badgeName),
        cardTitle: badgeName,
        body: text.badge.body(languageName),
      };
    }
    case "unitTest":
      return {
        eyebrow: text.unitTest.eyebrow,
        title: text.unitTest.title(achievement.unitOrder),
        cardTitle: text.unitTest.cardTitle(
          achievement.unitOrder,
          achievement.unitTitle,
        ),
        body: text.unitTest.body(achievement.unitTitle),
      };
  }
}
