"use client";

import { Bot } from "lucide-react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import { createDuelRoom } from "@/app/(app)/main/actions";
import { FocusPlaceholder } from "@/components/shell/focus-placeholder";
import { useDuelMatch } from "@/hooks/use-duel-match";
import type { RoomEventListener } from "@/lib/adapters/realtime";
import { getRoundStatus, type RoundStatus } from "@/lib/game/duel";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { LeaveMatch } from "./leave-match";
import { MatchResult } from "./match-result";
import { PlayerPanel } from "./player-panel";
import { QuestionPanel } from "./question-panel";
import { RoundHeader } from "./round-header";
import { RoundHint } from "./round-hint";

const text = UI_TEXT.duel;

const NUSA_MOOD_BY_STATUS: Record<RoundStatus, NusaMood> = {
  open: "idle",
  locked: "think",
  won: "happy",
  lost: "think",
  "no-winner": "idle",
};

export type DuelPlayer = {
  id: string;
  name: string;
  level: number;
  isBot: boolean;
};

function OpponentAvatar({ opponent }: { opponent: DuelPlayer }) {
  return (
    <div className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-border-deco bg-surface font-heading text-3xl font-extrabold text-primary lg:size-36 lg:text-6xl">
      {opponent.isBot ? (
        <Bot className="size-8 lg:size-18" />
      ) : (
        opponent.name.charAt(0).toUpperCase()
      )}
    </div>
  );
}

type DuelMatchProps = {
  roomCode: string;
  languageCode: LanguageCode;
  player: DuelPlayer;
  opponent: DuelPlayer;
  listenForEvents: (listener: RoomEventListener) => () => void;
  isOpponentConnected: boolean;
};

export function DuelMatch({
  roomCode,
  languageCode,
  player,
  opponent,
  listenForEvents,
  isOpponentConnected,
}: DuelMatchProps) {
  const {
    state,
    question,
    matchEnd,
    selectedOptionIndex,
    attackerId,
    answerQuestion,
    expireRound,
  } = useDuelMatch({
    roomCode,
    playerId: player.id,
    opponentId: opponent.id,
    listenForEvents,
    isOpponentConnected,
  });

  const ownResult = matchEnd?.results[player.id];
  if (ownResult) {
    return (
      <MatchResult
        outcome={ownResult.outcome}
        languageCode={languageCode}
        missedWords={ownResult.missedWords}
        opponent={
          opponent.isBot ? null : { id: opponent.id, nickname: opponent.name }
        }
        onPlayAgain={() => createDuelRoom(languageCode)}
      />
    );
  }
  if (!question) return <FocusPlaceholder />;

  const status = getRoundStatus(state, player.id);
  const isAnswering = state.phase === "answering";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-content flex-col lg:grid lg:grid-cols-[14rem_minmax(0,1fr)_14rem] lg:content-center lg:items-stretch lg:gap-8 lg:px-8 lg:py-10 xl:grid-cols-[18rem_minmax(0,1fr)_18rem]">
      <h1 className="sr-only">{text.title}</h1>
      <PlayerPanel
        side="opponent"
        name={opponent.name}
        level={opponent.level}
        health={state.health[opponent.id]}
        avatar={<OpponentAvatar opponent={opponent} />}
        isAttacking={attackerId === opponent.id}
        isHit={attackerId === player.id}
      />
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-4 px-4 py-6 lg:px-0 lg:py-0">
        <RoundHeader
          roundNumber={state.roundNumber}
          languageName={LANGUAGE_NAMES[languageCode]}
          isTimerRunning={isAnswering}
          onExpire={expireRound}
        />
        <QuestionPanel
          question={question}
          languageCode={languageCode}
          selectedOptionIndex={selectedOptionIndex}
          canAnswer={status === "open"}
          isRoundOver={!isAnswering}
          onSelectOption={answerQuestion}
        />
        <RoundHint status={status} opponentName={opponent.name} />
      </div>
      <PlayerPanel
        side="self"
        name={text.selfName}
        level={player.level}
        health={state.health[player.id]}
        avatar={
          <Nusa
            outfit={languageCode}
            mood={NUSA_MOOD_BY_STATUS[status]}
            className="w-21 lg:w-36"
          />
        }
        isAttacking={attackerId === player.id}
        isHit={attackerId === opponent.id}
      >
        <LeaveMatch />
      </PlayerPanel>
    </main>
  );
}
