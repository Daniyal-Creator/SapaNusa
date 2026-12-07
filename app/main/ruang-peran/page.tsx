import type { Metadata } from "next";
import {
  MatchmakingScreen,
  type MatchmakingLanguage,
} from "@/components/roleplay/matchmaking-screen";
import { getLearner, getUnits } from "@/lib/db/learning";
import { getPreferences } from "@/lib/db/profile";
import { getRoleplayCards } from "@/lib/db/roleplay-cards";
import {
  countCompletedUnits,
  isGameUnlocked,
  REQUIRED_COMPLETED_UNITS,
} from "@/lib/game/game-gates";
import { getActiveTargetLanguage, LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { getLevelProgress } from "@/lib/xp";

export const metadata: Metadata = {
  title: UI_TEXT.matchmaking.pageTitle,
};

export default async function MatchmakingPage({
  searchParams,
}: PageProps<"/main/ruang-peran">) {
  const learner = await getLearner();
  const activeLanguage = getActiveTargetLanguage(
    learner,
    (await searchParams)[LANGUAGE_PARAM],
  );

  const languages: MatchmakingLanguage[] = await Promise.all(
    learner.targetLanguages.map(async ({ code, xp }) => {
      const level = getLevelProgress(xp).level;
      const completedUnits = countCompletedUnits(await getUnits(code));
      return {
        code,
        level,
        lockedRequirement: isGameUnlocked("roleplay", completedUnits)
          ? null
          : REQUIRED_COMPLETED_UNITS.roleplay,
        cards: await getRoleplayCards(code, level),
      };
    }),
  );

  return (
    <MatchmakingScreen
      languages={languages}
      initialCode={activeLanguage.code}
      ownArea={learner.province}
      isCameraOffAtStart={(await getPreferences(learner.id)).isCameraOffAtStart}
    />
  );
}
