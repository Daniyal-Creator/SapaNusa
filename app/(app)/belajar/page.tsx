import type { Metadata } from "next";
import { ComebackDialog } from "@/components/comeback/comeback-dialog";
import { LeaderboardCard } from "@/components/leaderboard/leaderboard-card";
import { ActiveLanguageMemory } from "@/components/learn/active-language-memory";
import { LanguageMenu } from "@/components/learn/language-menu";
import { LearnTopBar } from "@/components/learn/learn-top-bar";
import { LearningModeTabs } from "@/components/learn/learning-mode-tabs";
import { LearningJourney } from "@/components/learn/learning-journey";
import { LearningSwitchNotice } from "@/components/learn/learning-switch-notice";
import { StreakMeter } from "@/components/learn/streak-meter";
import { AKSARA_LESSON_BASE_PATH } from "@/lib/aksara/routes";
import { COMEBACK_SIMULATION_PARAM } from "@/lib/comeback/simulation";
import { getAksaraUnits } from "@/lib/db/aksara";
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

  // Margin bawah negatif mengisi ruang navigasi bawah dengan latar jalur, bukan strip kosong.
  return (
    <main className="-mb-24 flex flex-1 flex-col lg:mb-0 lg:h-dvh lg:flex-none lg:overflow-clip">
      <LearnTopBar
        languageCodes={languageCodes}
        activeCode={activeLanguage.code}
        extraParams={learningModeParams(mode)}
        streakDays={learner.streakDays}
      />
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
          <LeaderboardCard
            standing={standing}
            outfit={preferences.nusaOutfit}
            photoUrl={picture.url}
            name={learner.nickname}
          />
        }
      />
      <LearningSwitchNotice
        languageCode={activeLanguage.code}
        savedLanguageCode={learner.savedActiveLanguageCode}
        mode={mode}
        topClassName="top-4 lg:top-44"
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
