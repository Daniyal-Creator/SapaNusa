import type { Metadata } from "next";
import { AksaraBoardCard } from "@/components/aksara/aksara-board-card";
import { ComebackDialog } from "@/components/comeback/comeback-dialog";
import { LeaderboardCard } from "@/components/leaderboard/leaderboard-card";
import { ActiveLanguageMemory } from "@/components/learn/active-language-memory";
import { LanguageMenu } from "@/components/learn/language-menu";
import { LanguageProgress } from "@/components/learn/language-progress";
import { LanguageSwitcher } from "@/components/learn/language-switcher";
import { LearningModeTabs } from "@/components/learn/learning-mode-tabs";
import { LearningJourney } from "@/components/learn/learning-journey";
import { StreakMeter } from "@/components/learn/streak-meter";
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
import { getProfilePicture } from "@/lib/db/profile-photo";
import {
  LEARNING_MODE_PARAM,
  learningModeParams,
  parseLearningMode,
} from "@/lib/learning-mode";
import { buildLearningPath } from "@/lib/learning-path";
import { getActiveTargetLanguage, LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.nav.learn,
};

export default async function LearnPage({
  searchParams,
}: PageProps<"/belajar">) {
  const learner = await getLearner();
  const languageCodes = learner.targetLanguages.map(
    (language) => language.code,
  );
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
  const [standing, preferences, picture] = await Promise.all([
    getViewerStanding(learner.id),
    getPreferences(learner.id),
    getProfilePicture(learner.id),
  ]);
  const comebackGreeting = await getComebackGreeting(
    activeLanguage.code,
    params[COMEBACK_SIMULATION_PARAM],
  );

  return (
    <main className="flex flex-1 flex-col lg:h-dvh lg:flex-none lg:overflow-clip">
      <header className="relative z-10 shrink-0 border-b-2 border-border-deco bg-surface px-4 pt-4 pb-3 lg:hidden">
        <div className="mx-auto flex w-full max-w-content flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <LanguageSwitcher
              languageCodes={languageCodes}
              activeCode={activeLanguage.code}
              extraParams={learningModeParams(mode)}
              hasAddLanguage
            />
            <StreakMeter days={learner.streakDays} />
          </div>
          <LanguageProgress
            languageCode={activeLanguage.code}
            xp={activeLanguage.xp}
          />
        </div>
      </header>
      <div className="ornament-tumpal relative z-10 shrink-0 opacity-75 lg:hidden" />

      <LearningJourney
        key={`${mode}:${activeLanguage.code}`}
        units={path}
        languageCode={activeLanguage.code}
        lessonBasePath={isAksaraMode ? AKSARA_LESSON_BASE_PATH : undefined}
        headerActions={
          <div className="flex items-center gap-2.5">
            <StreakMeter days={learner.streakDays} />
            <LanguageMenu
              languageCodes={languageCodes}
              activeCode={activeLanguage.code}
              extraParams={learningModeParams(mode)}
            />
          </div>
        }
        toolbar={
          <LearningModeTabs
            activeMode={mode}
            languageCode={activeLanguage.code}
          />
        }
        companions={
          <>
            <LeaderboardCard
              standing={standing}
              outfit={preferences.nusaOutfit}
              photoUrl={picture.url}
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
          </>
        }
      />
      <ComebackDialog greeting={comebackGreeting} learnerId={learner.id} />
      <ActiveLanguageMemory
        activeCode={activeLanguage.code}
        savedCode={learner.savedActiveLanguageCode}
        isRequestedByAddress={activeLanguage.code === params[LANGUAGE_PARAM]}
      />
    </main>
  );
}
