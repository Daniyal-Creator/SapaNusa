import { LanguageProgress } from "@/components/learn/language-progress";
import { StreakBadge } from "@/components/learn/streak-badge";
import { XpBar } from "@/components/ui/progress-bar";
import type { Learner } from "@/lib/db/learning";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { getLevelProgress } from "@/lib/xp";

type LearnerSummaryProps = {
  learner: Learner;
  activeLanguageCode?: LanguageCode;
  compact?: boolean;
  className?: string;
};

export function LearnerSummary({
  learner,
  activeLanguageCode,
  compact = false,
  className = "",
}: LearnerSummaryProps) {
  const languages = activeLanguageCode
    ? learner.targetLanguages.filter(
        (language) => language.code === activeLanguageCode,
      )
    : learner.targetLanguages;
  const visibleLanguages =
    languages.length > 0 ? languages : learner.targetLanguages.slice(0, 1);

  return (
    <section
      aria-label={UI_TEXT.learn.progressSummary}
      className={`flex-col gap-2 rounded-2xl border border-border-deco/75 bg-surface/80 p-2.5 ${className}`}
    >
      <div className={compact ? "text-sm [&>p]:text-sm" : ""}>
        <StreakBadge days={learner.streakDays} />
      </div>
      {visibleLanguages.map((language) =>
        compact ? (
          <CompactLanguageProgress
            key={language.code}
            languageCode={language.code}
            xp={language.xp}
          />
        ) : (
          <LanguageProgress
            key={language.code}
            languageCode={language.code}
            xp={language.xp}
          />
        ),
      )}
    </section>
  );
}

function CompactLanguageProgress({
  languageCode,
  xp,
}: {
  languageCode: LanguageCode;
  xp: number;
}) {
  const { level, xpIntoLevel, xpForNextLevel } = getLevelProgress(xp);
  const fullLabel = UI_TEXT.learn.languageLevel(
    LANGUAGE_NAMES[languageCode],
    level,
  );

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-1 text-xs font-bold">
        <span className="truncate text-heading">
          {LANGUAGE_NAMES[languageCode]} · {UI_TEXT.learn.levelShort(level)}
        </span>
        <span className="shrink-0 text-[0.7rem] text-muted">
          {UI_TEXT.xpProgress(xpIntoLevel, xpForNextLevel)}
        </span>
      </div>
      <XpBar current={xpIntoLevel} needed={xpForNextLevel} label={fullLabel} />
    </div>
  );
}
