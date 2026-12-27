import { getAchievementCopy } from "@/lib/achievement/achievement-copy";
import type { Achievement } from "@/lib/achievement/achievements";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { AchievementEmblem } from "./achievement-emblem";
import { ShareAchievementButton } from "./share-achievement-button";
import { UnitTestReveal } from "./unit-test-reveal";

type AchievementHighlightProps = {
  achievement: Achievement;
  learnerName: string;
  languageCode: LanguageCode;
};

/** Kartu perayaan pencapaian di layar hasil pelajaran, lengkap dengan tombol bagikan. */
export function AchievementHighlight({
  achievement,
  learnerName,
  languageCode,
}: AchievementHighlightProps) {
  const copy = getAchievementCopy(achievement, LANGUAGE_NAMES[languageCode]);

  return (
    <section className="card flex w-full flex-col items-center gap-2 border-gold bg-highlight p-4">
      {achievement.kind === "unitTest" ? (
        <UnitTestReveal
          unitOrder={achievement.unitOrder}
          unitTitle={achievement.unitTitle}
          learnerName={learnerName}
        />
      ) : (
        <AchievementEmblem
          achievement={achievement}
          learnerName={learnerName}
          className="w-40"
        />
      )}
      <h2 className="text-2xl">{copy.title}</h2>
      <p>{copy.body}</p>
      <ShareAchievementButton
        achievement={achievement}
        learnerName={learnerName}
        languageCode={languageCode}
      />
    </section>
  );
}
