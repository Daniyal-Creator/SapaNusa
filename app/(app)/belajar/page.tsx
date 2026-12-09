import type { Metadata } from "next";
import { CulturalBackdrop } from "@/components/learn/cultural-backdrop";
import { LanguageProgress } from "@/components/learn/language-progress";
import { LanguageSwitcher } from "@/components/learn/language-switcher";
import { LearningPath } from "@/components/learn/learning-path";
import { StreakBadge } from "@/components/learn/streak-badge";
import { UnitList } from "@/components/learn/unit-list";
import { getLearner, getUnits } from "@/lib/db/learning";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { buildLearningPath, getCurrentUnit } from "@/lib/learning-path";
import { getActiveTargetLanguage, LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.nav.learn,
};

export default async function LearnPage({
  searchParams,
}: PageProps<"/belajar">) {
  const learner = await getLearner();
  const { targetLanguages } = learner;
  const activeLanguage = getActiveTargetLanguage(
    learner,
    (await searchParams)[LANGUAGE_PARAM],
  );
  const path = buildLearningPath(await getUnits(activeLanguage.code));
  const currentUnit = getCurrentUnit(path);

  return (
    <main className="flex flex-1 flex-col">
      <header className="relative z-10 border-b-2 border-border-deco bg-surface px-4 pt-4 pb-3 lg:px-8 lg:py-6">
        <div className="mx-auto flex w-full max-w-content flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="sr-only text-3xl lg:not-sr-only">
              {UI_TEXT.learn.title(LANGUAGE_NAMES[activeLanguage.code])}
            </h1>
            <LanguageSwitcher
              languageCodes={targetLanguages.map((language) => language.code)}
              activeCode={activeLanguage.code}
            />
            <div className="lg:hidden">
              <StreakBadge days={learner.streakDays} />
            </div>
          </div>
          <div className="lg:hidden">
            <LanguageProgress
              languageCode={activeLanguage.code}
              xp={activeLanguage.xp}
            />
          </div>
        </div>
      </header>
      <div className="ornament-tumpal relative z-10 opacity-75" />

      <div className="relative flex-1 overflow-hidden">
        <CulturalBackdrop />
        <div className="relative z-10 mx-auto grid w-full max-w-content gap-10 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:px-8 lg:py-8">
          {currentUnit && (
            <LearningPath
              unit={currentUnit}
              languageCode={activeLanguage.code}
            />
          )}
          <UnitList units={path} />
        </div>
      </div>
    </main>
  );
}
