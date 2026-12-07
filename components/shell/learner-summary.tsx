import { LanguageProgress } from "@/components/learn/language-progress";
import { StreakBadge } from "@/components/learn/streak-badge";
import type { Learner } from "@/lib/db/learning";
import { UI_TEXT } from "@/lib/ui-text";

type LearnerSummaryProps = {
  learner: Learner;
  className?: string;
};

export function LearnerSummary({
  learner,
  className = "",
}: LearnerSummaryProps) {
  return (
    <section
      aria-label={UI_TEXT.learn.progressSummary}
      className={`card flex-col gap-4 p-4 ${className}`}
    >
      <StreakBadge days={learner.streakDays} />
      {learner.targetLanguages.map((language) => (
        <LanguageProgress
          key={language.code}
          languageCode={language.code}
          xp={language.xp}
        />
      ))}
    </section>
  );
}
