"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { PlayerMenu } from "@/components/player/player-menu";
import { Button, buttonClassName } from "@/components/ui/button";
import type { VocabularyEntry } from "@/lib/db/vocabulary";
import type { DuelOutcome } from "@/lib/game/duel";
import type { LanguageCode } from "@/lib/languages";
import type { PlayerIdentity } from "@/lib/player";
import { UI_TEXT } from "@/lib/ui-text";
import { getDuelXpReward } from "@/lib/xp";

const text = UI_TEXT.duel;

type MatchResultProps = {
  outcome: DuelOutcome;
  languageCode: LanguageCode;
  missedWords: VocabularyEntry[];
  /** Lawan manusia yang bisa dijadikan Teman; null untuk Bot Latihan. */
  opponent: PlayerIdentity | null;
  onPlayAgain: () => void;
};

export function MatchResult({
  outcome,
  languageCode,
  missedWords,
  opponent,
  onPlayAgain,
}: MatchResultProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const description =
    outcome === "win"
      ? text.result.winCheer[languageCode]
      : text.result.description[outcome];

  // Layar berganti tanpa navigasi, jadi pindahkan fokus ke judul hasil.
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center gap-4 px-4 py-10 text-center">
      <Nusa
        outfit={languageCode}
        mood={outcome === "win" ? "happy" : "wave"}
        className="w-32 lg:w-40"
      />
      <h1 ref={titleRef} tabIndex={-1} className="text-4xl outline-none">
        {text.result.title[outcome]}
      </h1>
      <p className="text-muted">{description}</p>
      {opponent && (
        <div className="flex items-center gap-1.5 text-sm">
          <span className="text-muted">{UI_TEXT.player.opponentLabel}</span>
          <PlayerMenu player={opponent} className="font-extrabold" />
        </div>
      )}
      <p className="rounded-full bg-gold px-5 py-1.5 text-lg font-extrabold text-heading">
        {UI_TEXT.xpReward(getDuelXpReward(outcome))}
      </p>

      <section className="card w-full p-4 text-left">
        <h2 className="text-xl">{text.missedWords}</h2>
        {missedWords.length === 0 ? (
          <p className="mt-1 text-muted">{text.noMissedWords}</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-1">
            {missedWords.map(({ word, indonesianMeaning }) => (
              <li key={word}>
                <span lang={languageCode} className="font-bold">
                  {word}
                </span>{" "}
                ({indonesianMeaning})
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex w-full flex-col gap-3">
        <Button onClick={onPlayAgain}>{text.playAgain}</Button>
        <Link href="/main" className={buttonClassName("secondary")}>
          {text.backToArena}
        </Link>
      </div>
    </main>
  );
}
