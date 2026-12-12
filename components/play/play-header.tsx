import { LanguageSwitcher } from "@/components/learn/language-switcher";
import { StreakBadge } from "@/components/learn/streak-badge";
import { XpBar } from "@/components/ui/progress-bar";
import { Ribbon } from "@/components/ui/ribbon";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { getLevelProgress } from "@/lib/xp";

const text = UI_TEXT.play;

type PlayHeaderProps = {
  languageCodes: LanguageCode[];
  activeLanguageCode: LanguageCode;
  activeLanguageXp: number;
  streakDays: number;
};

export function PlayHeader({
  languageCodes,
  activeLanguageCode,
  activeLanguageXp,
  streakDays,
}: PlayHeaderProps) {
  const { level, xpIntoLevel, xpForNextLevel } =
    getLevelProgress(activeLanguageXp);
  const levelLabel = UI_TEXT.learn.languageLevel(
    LANGUAGE_NAMES[activeLanguageCode],
    level,
  );

  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <Ribbon size="large">{text.modeLabel}</Ribbon>
      <span
        aria-hidden="true"
        className="hidden h-0.5 min-w-8 flex-1 rounded-full bg-border-deco/60 md:block"
      />
      <div className="flex flex-wrap items-center gap-2">
        <LanguageSwitcher
          languageCodes={languageCodes}
          activeCode={activeLanguageCode}
          basePath="/main"
          label={text.languageSwitcher}
        />
        <div className="flex w-44 flex-col gap-1 rounded-full border-2 border-border-deco bg-card px-4 py-1.5">
          <div className="flex items-baseline justify-between gap-2 text-xs font-bold">
            <span className="text-heading">
              {UI_TEXT.learn.levelShort(level)}
            </span>
            <span className="text-muted">
              {UI_TEXT.xpProgress(xpIntoLevel, xpForNextLevel)}
            </span>
          </div>
          <XpBar
            current={xpIntoLevel}
            needed={xpForNextLevel}
            label={levelLabel}
          />
        </div>
        <div className="rounded-full border-2 border-border-deco bg-card px-4 py-1">
          <StreakBadge days={streakDays} />
        </div>
      </div>
    </header>
  );
}
