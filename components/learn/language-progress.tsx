import { LabeledMeter } from "@/components/ui/labeled-meter";
import { XpBar } from "@/components/ui/progress-bar";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { getLevelProgress } from "@/lib/xp";

type LanguageProgressProps = {
  languageCode: LanguageCode;
  xp: number;
};

export function LanguageProgress({ languageCode, xp }: LanguageProgressProps) {
  const { level, xpIntoLevel, xpForNextLevel } = getLevelProgress(xp);
  const label = UI_TEXT.learn.languageLevel(
    LANGUAGE_NAMES[languageCode],
    level,
  );

  return (
    <LabeledMeter
      label={label}
      valueText={UI_TEXT.xpProgress(xpIntoLevel, xpForNextLevel)}
    >
      <XpBar current={xpIntoLevel} needed={xpForNextLevel} label={label} />
    </LabeledMeter>
  );
}
