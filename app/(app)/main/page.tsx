import type { Metadata } from "next";
import { ChevronRight, Users } from "lucide-react";
import Link from "next/link";
import { ActiveLanguageMemory } from "@/components/learn/active-language-memory";
import { ArenaBanner } from "@/components/play/arena-banner";
import { GameCard } from "@/components/play/game-card";
import { JoinRoomForm } from "@/components/play/join-room-form";
import {
  DuelIllustration,
  LanternNightIllustration,
  MarketIllustration,
} from "@/components/play/mode-illustrations";
import { PlayHeader } from "@/components/play/play-header";
import { Button, buttonClassName } from "@/components/ui/button";
import { getLearner, getUnits } from "@/lib/db/learning";
import { FRIENDS_PATH } from "@/lib/friendship";
import { ROUND_DURATION_MS } from "@/lib/game/duel";
import {
  countCompletedUnits,
  isGameUnlocked,
  REQUIRED_COMPLETED_UNITS,
  type GameKind,
} from "@/lib/game/game-gates";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { getActiveTargetLanguage, LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { DUEL_WIN_XP_REWARD, ROLEPLAY_XP_REWARD } from "@/lib/xp";
import { createDuelRoom } from "./actions";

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
  const completedUnits = countCompletedUnits(await getUnits(language.code));
  const languageQuery = `${LANGUAGE_PARAM}=${language.code}`;

  function lockedMessage(game: GameKind) {
    return isGameUnlocked(game, completedUnits)
      ? null
      : text.locked(REQUIRED_COMPLETED_UNITS[game], languageName);
  }

  return (
    <main className="flex w-full flex-1 flex-col gap-4 px-4 py-4 lg:py-5 lg:pr-6 lg:pl-sidebar-offset">
      <ActiveLanguageMemory
        activeCode={language.code}
        savedCode={learner.savedActiveLanguageCode}
        isRequestedByAddress={language.code === requestedCode}
      />
      <PlayHeader
        languageCodes={learner.targetLanguages.map(({ code }) => code)}
        activeLanguageCode={language.code}
        activeLanguageXp={language.xp}
        streakDays={learner.streakDays}
      />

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
            action={
              <form action={createDuelRoom.bind(null, language.code)}>
                <Button type="submit" variant="gold" className="w-full">
                  {text.duel.action}
                </Button>
              </form>
            }
          />
          <GameCard
            accent="teal"
            title={text.roleplay.title}
            body={text.roleplay.body}
            detail={text.roleplay.detail}
            xpBadge={text.xpReward(ROLEPLAY_XP_REWARD)}
            lockedMessage={lockedMessage("roleplay")}
            illustration={<MarketIllustration />}
            action={
              <Link
                href={`/main/ruang-peran?${languageQuery}`}
                className={buttonClassName("teal", "w-full")}
              >
                {text.roleplay.action}
              </Link>
            }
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

      <Link
        href={FRIENDS_PATH}
        className="card flex items-center gap-3 bg-card/95 p-4 transition-colors hover:bg-highlight"
      >
        <Users className="size-6 shrink-0 text-primary" aria-hidden="true" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-heading text-lg font-extrabold text-heading">
            {UI_TEXT.friends.playLink}
          </span>
          <span className="text-sm text-muted">
            {UI_TEXT.friends.playLinkHint}
          </span>
        </span>
        <ChevronRight
          className="size-5 shrink-0 text-primary"
          aria-hidden="true"
        />
      </Link>
    </main>
  );
}
