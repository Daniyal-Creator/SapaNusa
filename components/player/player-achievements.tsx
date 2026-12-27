import { AchievementEmblem } from "@/components/share/achievement-emblem";
import { UnitTestEmblem } from "@/components/share/unit-test-emblem";
import { getAchievementCopy } from "@/lib/achievement/achievement-copy";
import {
  getLanguageAchievements,
  type Achievement,
} from "@/lib/achievement/achievements";
import type { LanguageUnitTests } from "@/lib/db/public-profile";
import type { TargetLanguage } from "@/lib/db/learning";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.player;

type PlayerAchievementsProps = {
  targetLanguages: TargetLanguage[];
};

/** Lencana dan Level pemain lain per bahasa; hanya dilihat, tidak bisa dibagikan. */
export function PlayerAchievements({
  targetLanguages,
}: PlayerAchievementsProps) {
  return (
    <ul className="flex flex-col gap-2">
      {targetLanguages.map(({ code, xp }) => {
        const { level, badge } = getLanguageAchievements(xp);
        return (
          <li key={code} className="card flex flex-col gap-3 p-4">
            <h3 className="text-lg">
              {UI_TEXT.achievement.languageChip(LANGUAGE_NAMES[code])}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {badge ? (
                <AchievementTile achievement={badge} languageCode={code} />
              ) : (
                <p className="flex items-center justify-center rounded-2xl border-2 border-dashed border-border-deco px-2 text-center text-sm text-muted">
                  {text.noBadgeYet}
                </p>
              )}
              <AchievementTile achievement={level} languageCode={code} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

type AchievementTileProps = {
  achievement: Achievement;
  languageCode: LanguageCode;
};

function AchievementTile({ achievement, languageCode }: AchievementTileProps) {
  const { cardTitle } = getAchievementCopy(
    achievement,
    LANGUAGE_NAMES[languageCode],
  );
  return (
    <div className="flex items-center gap-2.5">
      <AchievementEmblem achievement={achievement} className="w-14 shrink-0" />
      <p className="min-w-0 font-heading text-base leading-tight font-extrabold">
        {cardTitle}
      </p>
    </div>
  );
}

type PlayerUnitTestMedalsProps = {
  ownerName: string;
  passedUnitTests: LanguageUnitTests[];
};

/** Medali Tes Unit yang sudah diraih pemain lain, dikelompokkan per bahasa. */
export function PlayerUnitTestMedals({
  ownerName,
  passedUnitTests,
}: PlayerUnitTestMedalsProps) {
  const languagesWithMedals = passedUnitTests.filter(
    ({ unitTests }) => unitTests.length > 0,
  );
  if (languagesWithMedals.length === 0) {
    return (
      <p className="rounded-3xl border-2 border-dashed border-border-deco bg-surface px-4 py-5 text-center text-sm text-muted">
        {text.noUnitTests(ownerName)}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {languagesWithMedals.map(({ languageCode, unitTests }) => (
        <li key={languageCode} className="card flex flex-col gap-3 p-4">
          <h3 className="text-lg">
            {UI_TEXT.achievement.languageChip(LANGUAGE_NAMES[languageCode])}
          </h3>
          <ul className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-4">
            {unitTests.map(({ unitId, unitOrder, unitTitle }) => (
              <li
                key={unitId}
                title={text.unitTestLabel(unitOrder, unitTitle)}
                className="flex flex-col items-center gap-1 text-center"
              >
                <UnitTestEmblem
                  unitOrder={unitOrder}
                  unitTitle={unitTitle}
                  className="w-16"
                />
                <span className="sr-only">
                  {text.unitTestLabel(unitOrder, unitTitle)}
                </span>
                <span
                  aria-hidden="true"
                  className="line-clamp-2 text-xs font-bold text-heading"
                >
                  {unitTitle}
                </span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
