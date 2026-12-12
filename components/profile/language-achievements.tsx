import { AchievementEmblem } from "@/components/share/achievement-emblem";
import { BadgeEmblem } from "@/components/share/badge-emblem";
import { ShareAchievementButton } from "@/components/share/share-achievement-button";
import { getAchievementCopy } from "@/lib/achievement/achievement-copy";
import {
  getLanguageAchievements,
  type Achievement,
} from "@/lib/achievement/achievements";
import type { BadgeTierId } from "@/lib/achievement/badges";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.achievement;

type LanguageAchievementsProps = {
  languageCode: LanguageCode;
  languageXp: number;
  learnerName: string;
};

/** Lencana dan Level satu bahasa di profil, masing-masing bisa dibagikan. */
export function LanguageAchievements({
  languageCode,
  languageXp,
  learnerName,
}: LanguageAchievementsProps) {
  const { level, badge, nextBadge } = getLanguageAchievements(languageXp);
  const languageName = LANGUAGE_NAMES[languageCode];

  return (
    <article className="card flex flex-col gap-3 p-4">
      <h3 className="text-lg">{text.languageChip(languageName)}</h3>
      {badge ? (
        <AchievementRow
          achievement={badge}
          languageCode={languageCode}
          learnerName={learnerName}
          shareLabel={text.shareBadge}
        />
      ) : (
        nextBadge && <LockedBadgeRow tierId={nextBadge.tierId} />
      )}
      <p className="text-xs text-muted">
        {nextBadge
          ? text.nextBadge(
              nextBadge.xpNeeded,
              text.badgeNames[nextBadge.tierId],
            )
          : text.highestBadge}
      </p>
      <AchievementRow
        achievement={level}
        languageCode={languageCode}
        learnerName={learnerName}
        shareLabel={text.shareLevel}
      />
    </article>
  );
}

type LockedBadgeRowProps = {
  tierId: BadgeTierId;
};

function LockedBadgeRow({ tierId }: LockedBadgeRowProps) {
  return (
    <div className="flex items-center gap-3">
      <BadgeEmblem
        tierId={tierId}
        className="w-14 shrink-0 opacity-40 grayscale"
      />
      <p className="font-heading text-lg font-extrabold text-muted">
        {text.badgeNames[tierId]}
        <span className="sr-only">, {UI_TEXT.locked}</span>
      </p>
    </div>
  );
}

type AchievementRowProps = {
  achievement: Achievement;
  languageCode: LanguageCode;
  learnerName: string;
  shareLabel: string;
};

function AchievementRow({
  achievement,
  languageCode,
  learnerName,
  shareLabel,
}: AchievementRowProps) {
  const { cardTitle } = getAchievementCopy(
    achievement,
    LANGUAGE_NAMES[languageCode],
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      <AchievementEmblem achievement={achievement} className="w-14 shrink-0" />
      <p className="min-w-32 flex-1 font-heading text-lg font-extrabold">
        {cardTitle}
      </p>
      <ShareAchievementButton
        achievement={achievement}
        learnerName={learnerName}
        languageCode={languageCode}
        label={shareLabel}
      />
    </div>
  );
}
