import type { Metadata } from "next";
import Link from "next/link";
import { ActiveLanguageMemory } from "@/components/learn/active-language-memory";
import { LearningSwitchNotice } from "@/components/learn/learning-switch-notice";
import { GateArrival } from "@/components/gate-transition/gate-arrival";
import { ArenaBanner } from "@/components/play/arena-banner";
import { CreateDuelRoomButton } from "@/components/play/create-duel-room-button";
import { CreateRoleplayRoomButton } from "@/components/play/create-roleplay-room-button";
import { GameCard } from "@/components/play/game-card";
import { JoinRoomForm } from "@/components/play/join-room-form";
import {
  DuelIllustration,
  LanternNightIllustration,
  MarketIllustration,
} from "@/components/play/mode-illustrations";
import { PlayHeader } from "@/components/play/play-header";
import { buttonClassName } from "@/components/ui/button";
import { getLearner, getUnits } from "@/lib/db/learning";
import { ROUND_DURATION_MS } from "@/lib/game/duel";
import {
  countCompletedLessons,
  isGameUnlocked,
  REQUIRED_COMPLETED_LESSONS,
  type GameKind,
} from "@/lib/game/game-gates";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { getActiveTargetLanguage, LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { DUEL_WIN_XP_REWARD, ROLEPLAY_XP_REWARD } from "@/lib/xp";

const text = UI_TEXT.play;
const MS_PER_SECOND = 1000;
const ROUND_SECONDS = ROUND_DURATION_MS / MS_PER_SECOND;

export const metadata: Metadata = {
  title: UI_TEXT.nav.play,
};

export default async function PlayPage({ searchParams }: PageProps<"/main">) {
  const learner = await getLearner();
  const requestedCode = (await searchParams)[LANGUAGE_PARAM];
  const language = getActiveTargetLanguage(learner, requestedCode);
  const languageName = LANGUAGE_NAMES[language.code];
  const completedLessons = countCompletedLessons(await getUnits(language.code));
  const languageQuery = `${LANGUAGE_PARAM}=${language.code}`;

  function lockedMessage(game: GameKind) {
    return isGameUnlocked(game, completedLessons)
      ? null
      : text.locked(REQUIRED_COMPLETED_LESSONS[game], languageName);
  }

  return (
    <main className="flex w-full flex-1 flex-col gap-4 px-4 py-4 lg:py-5 lg:pr-6 lg:pl-sidebar-offset">
      <ActiveLanguageMemory
        activeCode={language.code}
        savedCode={learner.savedActiveLanguageCode}
        isRequestedByAddress={language.code === requestedCode}
      />
      <LearningSwitchNotice
        languageCode={language.code}
        savedLanguageCode={learner.savedActiveLanguageCode}
        topClassName="top-4 lg:top-6"
      />
      <PlayHeader
        languageCodes={learner.targetLanguages.map(({ code }) => code)}
        activeLanguageCode={language.code}
        activeLanguageXp={language.xp}
        streakDays={learner.streakDays}
      />

      {/* "Balik ke Arena" dari hasil Adu Kosakata membuka gerbang ke halaman ini. */}
      <GateArrival />
      <ArenaBanner />

      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl lg:text-3xl">{text.modesHeading}</h2>
          <span
            aria-hidden="true"
            className="h-0.5 flex-1 rounded-full bg-border-deco/60"
          />
        </div>
        <div
          data-guide-target="play-arena"
          className="grid gap-4 md:grid-cols-3"
        >
          <GameCard
            accent="gold"
            title={text.duel.title}
            body={text.duel.body(ROUND_SECONDS)}
            detail={text.duel.detail}
            xpBadge={text.xpReward(DUEL_WIN_XP_REWARD)}
            lockedMessage={lockedMessage("duel")}
            illustration={<DuelIllustration />}
            action={<CreateDuelRoomButton languageCode={language.code} />}
          />
          <GameCard
            accent="teal"
            title={text.roleplay.title}
            body={text.roleplay.body}
            detail={text.roleplay.detail}
            xpBadge={text.xpReward(ROLEPLAY_XP_REWARD)}
            lockedMessage={lockedMessage("roleplay")}
            illustration={<MarketIllustration />}
            action={<CreateRoleplayRoomButton languageCode={language.code} />}
          />
          <GameCard
            accent="plum"
            title={text.aiPractice.title}
            body={text.aiPractice.body}
            detail={text.aiPractice.detail}
            lockedMessage={null}
            illustration={<LanternNightIllustration outfit={language.code} />}
            action={
              <Link
                href={`/latihan-ai?${languageQuery}`}
                className={buttonClassName("plum", "w-full")}
              >
                {text.aiPractice.action}
              </Link>
            }
          />
        </div>
      </section>

      <JoinRoomForm />
    </main>
  );
}
