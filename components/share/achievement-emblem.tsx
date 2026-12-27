import type { Achievement } from "@/lib/achievement/achievements";
import { BadgeEmblem } from "./badge-emblem";
import { LevelEmblem } from "./milestone-emblems";
import { UnitTestEmblem } from "./unit-test-emblem";

type AchievementEmblemProps = {
  achievement: Achievement;
  /** Medali resolusi tinggi, untuk kartu bagikan yang diunduh sebagai gambar. */
  isLarge?: boolean;
  /** Nama peraih, ditulis di medali yang mendukungnya. */
  learnerName?: string;
  className?: string;
};

export function AchievementEmblem({
  achievement,
  isLarge,
  learnerName,
  className,
}: AchievementEmblemProps) {
  switch (achievement.kind) {
    case "level":
      return (
        <LevelEmblem
          level={achievement.level}
          learnerName={learnerName}
          isLarge={isLarge}
          className={className}
        />
      );
    case "badge":
      return (
        <BadgeEmblem
          tierId={achievement.tierId}
          learnerName={learnerName}
          isLarge={isLarge}
          className={className}
        />
      );
    case "unitTest":
      return (
        <UnitTestEmblem
          unitOrder={achievement.unitOrder}
          unitTitle={achievement.unitTitle}
          learnerName={learnerName}
          isLarge={isLarge}
          className={className}
        />
      );
  }
}
