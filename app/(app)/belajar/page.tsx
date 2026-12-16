import type { Metadata } from "next";
import { AksaraBoardCard } from "@/components/aksara/aksara-board-card";
import { ComebackDialog } from "@/components/comeback/comeback-dialog";
import { LeaderboardCard } from "@/components/leaderboard/leaderboard-card";
import { CulturalBackdrop } from "@/components/learn/cultural-backdrop";
import { LanguageProgress } from "@/components/learn/language-progress";
import { LanguageSwitcher } from "@/components/learn/language-switcher";
import { LearningModeTabs } from "@/components/learn/learning-mode-tabs";
import { LearningPath } from "@/components/learn/learning-path";
import { StreakBadge } from "@/components/learn/streak-badge";
import { UnitList } from "@/components/learn/unit-list";
import { AKSARA_SCRIPTS, getCollectedKeys } from "@/lib/aksara/curriculum";
import {
  AKSARA_BOARD_OPEN_VALUE,
  AKSARA_BOARD_PARAM,
  AKSARA_LESSON_BASE_PATH,
} from "@/lib/aksara/routes";
import { COMEBACK_SIMULATION_PARAM } from "@/lib/comeback/simulation";
import { getAksaraUnits, getCompletedAksaraLessonIds } from "@/lib/db/aksara";
import { getComebackGreeting } from "@/lib/db/comeback";
import { getViewerStanding } from "@/lib/db/leaderboard";
import { getLearner, getUnits } from "@/lib/db/learning";
import { getPreferences } from "@/lib/db/profile";
import { getProfilePhotoUrl } from "@/lib/db/profile-photo";
import { LANGUAGE_NAMES } from "@/lib/languages";
import {
  LEARNING_MODE_PARAM,
  learningModeParams,
  parseLearningMode,
} from "@/lib/learning-mode";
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
  const params = await searchParams;
  const activeLanguage = getActiveTargetLanguage(
    learner,
    params[LANGUAGE_PARAM],
  );
  const mode = parseLearningMode(params[LEARNING_MODE_PARAM]);
  const isAksaraMode = mode === "aksara";
  const aksaraScript = AKSARA_SCRIPTS[activeLanguage.code];
  const path = buildLearningPath(
    isAksaraMode
      ? await getAksaraUnits(activeLanguage.code)
      : await getUnits(activeLanguage.code),
  );
  const currentUnit = getCurrentUnit(path);
  const [standing, preferences, photoUrl] = await Promise.all([
    getViewerStanding(learner.id),
    getPreferences(learner.id),
    getProfilePhotoUrl(learner.id),
  ]);
  const comebackGreeting = await getComebackGreeting(
    activeLanguage.code,
    params[COMEBACK_SIMULATION_PARAM],
  );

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
              extraParams={learningModeParams(mode)}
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
          <div className="relative flex flex-col gap-4">
            {/* Tab berada di antara judul unit dan Daftar Unit; di layar sempit ia turun ke atas jalur. */}
            <LearningModeTabs
              activeMode={mode}
              languageCode={activeLanguage.code}
              className="self-center lg:self-end xl:absolute xl:top-0 xl:right-0 xl:z-20"
            />
            {currentUnit && (
              <LearningPath
                key={mode}
                unit={currentUnit}
                languageCode={activeLanguage.code}
                lessonBasePath={
                  isAksaraMode ? AKSARA_LESSON_BASE_PATH : undefined
                }
              />
            )}
          </div>
          <div className="flex flex-col gap-6">
            <LeaderboardCard
              standing={standing}
              outfit={preferences.nusaOutfit}
              photoUrl={photoUrl}
              name={learner.nickname}
            />
            {isAksaraMode && (
              <AksaraBoardCard
                languageCode={activeLanguage.code}
                scriptName={aksaraScript.name}
                keyboardGroups={aksaraScript.keyboardGroups}
                collectedKeys={getCollectedKeys(
                  aksaraScript,
                  await getCompletedAksaraLessonIds(activeLanguage.code),
                )}
                totalKeyCount={aksaraScript.keys.length}
                isInitiallyExpanded={
                  params[AKSARA_BOARD_PARAM] === AKSARA_BOARD_OPEN_VALUE
                }
              />
            )}
            <UnitList units={path} />
          </div>
        </div>
      </div>
      <ComebackDialog greeting={comebackGreeting} learnerId={learner.id} />
    </main>
  );
}
