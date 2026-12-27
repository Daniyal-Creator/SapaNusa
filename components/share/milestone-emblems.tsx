import { MedalImage } from "./medal-image";

const LEVEL_MEDAL_COUNT = 15;

type LevelEmblemProps = {
  level: number;
  learnerName?: string;
  isLarge?: boolean;
  className?: string;
};

/** Medali bernomor Level; Level di atas 15 memakai medali Level 15. */
export function LevelEmblem({
  level,
  learnerName,
  isLarge,
  className,
}: LevelEmblemProps) {
  const medalNumber = Math.min(Math.max(level, 1), LEVEL_MEDAL_COUNT);

  return (
    <MedalImage
      src={`/images/lencana/medali-natural-level-${medalNumber}.webp`}
      learnerName={learnerName}
      isLarge={isLarge}
      className={className}
    />
  );
}
