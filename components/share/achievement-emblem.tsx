import type { Achievement } from "@/lib/achievement/achievements";
import { BadgeEmblem } from "./badge-emblem";
import { LevelEmblem, UnitTestEmblem } from "./milestone-emblems";

type AchievementEmblemProps = {
  achievement: Achievement;
  className?: string;
};

export function AchievementEmblem({
  achievement,
  className,
}: AchievementEmblemProps) {
  switch (achievement.kind) {
    case "level":
      return <LevelEmblem level={achievement.level} className={className} />;
    case "badge":
      return <BadgeEmblem tierId={achievement.tierId} className={className} />;
    case "unitTest":
      return (
        <UnitTestEmblem
          unitOrder={achievement.unitOrder}
          className={className}
        />
      );
  }
}
