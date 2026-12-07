import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/learn/language-switcher";
import { Nusa } from "@/components/nusa/nusa";
import { GameCard } from "@/components/play/game-card";
import { JoinRoomForm } from "@/components/play/join-room-form";
import { Button, buttonClassName } from "@/components/ui/button";
import { Gunungan } from "@/components/ui/ornaments";
import { Ribbon } from "@/components/ui/ribbon";
import { getLearner, getUnits } from "@/lib/db/learning";
import {
  countCompletedUnits,
  isGameUnlocked,
  REQUIRED_COMPLETED_UNITS,
  type GameKind,
} from "@/lib/game/game-gates";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { getActiveTargetLanguage, LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { createDuelRoom } from "./actions";

const text = UI_TEXT.play;

export const metadata: Metadata = {
  title: UI_TEXT.nav.play,
};

export default async function PlayPage({ searchParams }: PageProps<"/main">) {
  const learner = await getLearner();
  const language = getActiveTargetLanguage(
    learner,
    (await searchParams)[LANGUAGE_PARAM],
  );
  const languageName = LANGUAGE_NAMES[language.code];
  const completedUnits = countCompletedUnits(await getUnits(language.code));

  function lockedMessage(game: GameKind) {
    return isGameUnlocked(game, completedUnits)
      ? null
      : text.locked(REQUIRED_COMPLETED_UNITS[game], languageName);
  }

  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-5 px-4 py-5 lg:px-8 lg:py-8">
      <header className="flex items-end justify-between gap-3">
        <div className="flex flex-col items-start gap-2 pb-2">
          <Ribbon>{text.tagline}</Ribbon>
          <h1 className="text-3xl leading-tight lg:text-4xl">{text.title}</h1>
          <LanguageSwitcher
            languageCodes={learner.targetLanguages.map(({ code }) => code)}
            activeCode={language.code}
            basePath="/main"
            label={text.languageSwitcher}
          />
        </div>
        <Nusa outfit={language.code} mood="happy" className="w-22 lg:w-28" />
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <GameCard
          tone="dark"
          title={text.duel.title}
          body={text.duel.body}
          xpBadge={text.duel.xp}
          badge={text.duel.botBadge}
          lockedMessage={lockedMessage("duel")}
          illustration={
            <>
              <Nusa outfit="jv" mood="wave" className="w-20" />
              <span className="mb-10 font-heading text-3xl font-extrabold text-gold">
                VS
              </span>
              <Nusa outfit="su" mood="wave" className="w-20 -scale-x-100" />
            </>
          }
          action={
            <form action={createDuelRoom.bind(null, language.code)}>
              <Button type="submit" variant="secondary" className="w-full">
                {text.duel.action}
              </Button>
            </form>
          }
        />
        <GameCard
          tone="light"
          title={text.roleplay.title}
          body={text.roleplay.body}
          xpBadge={text.roleplay.xp}
          badge={text.roleplay.cameraBadge}
          lockedMessage={lockedMessage("roleplay")}
          illustration={<Gunungan className="h-28 w-auto" />}
          action={
            <Link
              href={`/main/ruang-peran?${LANGUAGE_PARAM}=${language.code}`}
              className={buttonClassName("primary", "w-full")}
            >
              {text.roleplay.action}
            </Link>
          }
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href={`/latihan-ai?${LANGUAGE_PARAM}=${language.code}`}
          className="flex items-center gap-3 rounded-3xl border-2 border-border-deco bg-page p-4 transition-colors hover:bg-surface"
        >
          <div className="flex-1">
            <span className="block font-heading text-xl font-extrabold">
              {text.aiPractice.title}
            </span>
            <span className="text-sm text-muted">{text.aiPractice.body}</span>
          </div>
          <ChevronRight className="size-6 text-primary" />
        </Link>
        <JoinRoomForm />
      </div>
    </main>
  );
}
