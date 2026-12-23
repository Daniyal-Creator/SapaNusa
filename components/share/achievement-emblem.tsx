import type { Achievement } from "@/lib/achievement/achievements";
import { BadgeEmblem } from "./badge-emblem";
import { LevelEmblem, UnitTestEmblem } from "./milestone-emblems";

type AchievementEmblemProps = {
  achievement: Achievement;
  /** Medali resolusi tinggi, untuk kartu bagikan yang diunduh sebagai gambar. */
  isLarge?: boolean;
  className?: string;
};

export function AchievementEmblem({
  achievement,
  isLarge,
  className,
}: AchievementEmblemProps) {
  switch (achievement.kind) {
    case "level":
      return <LevelEmblem level={achievement.level} className={className} />;
    case "badge":
      return (
        <BadgeEmblem
          tierId={achievement.tierId}
          isLarge={isLarge}
          className={className}
        />
      );
    case "unitTest":
      return (
        <UnitTestEmblem
          unitOrder={achievement.unitOrder}
          className={className}
        />
      );
  }
}
