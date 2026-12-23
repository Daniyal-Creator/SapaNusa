"use client";

import { Bot } from "lucide-react";
import { useEffect, useState } from "react";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import { GameTourOverlay } from "@/components/guide/game-tour-overlay";
import { LobbyLandscape } from "@/components/room/lobby-landscape";
import { FocusPlaceholder } from "@/components/shell/focus-placeholder";
import { useDuelMatch, type RoundQuestion } from "@/hooks/use-duel-match";
import { useGameTour } from "@/hooks/use-game-tour";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useRepeatingCount } from "@/hooks/use-repeating-count";
import type { RoomEventListener } from "@/lib/adapters/realtime";
import { getRoundStatus, type RoundStatus } from "@/lib/game/duel";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import type { NusaPose } from "@/lib/onboarding-mascot";
import { UI_TEXT } from "@/lib/ui-text";
import { DEFEAT_SCENE_MS, FallingMascot } from "./falling-mascot";
import { LeaveMatch } from "./leave-match";
import { MatchCelebration } from "./match-celebration";
import { MatchResult } from "./match-result";
import { PlayerPanel } from "./player-panel";
import { QuestionPanel } from "./question-panel";
import { RoundHeader } from "./round-header";
import { RoundHint } from "./round-hint";

const text = UI_TEXT.duel;

// Soal contoh selama tur pertama; tidak bisa dijawab dan bukan Ronde dari server.
const TOUR_PREVIEW_QUESTION: RoundQuestion = {
  round: 1,
  direction: "to-regional",
  prompt: UI_TEXT.gameTour.previewQuestion.prompt,
  options: [...UI_TEXT.gameTour.previewQuestion.options],
  correctOptionIndex: null,
};

// Arena berpemandangan hanya untuk layar lebar; tampilan HP belum diubah.
const WIDE_SCREEN_QUERY = "(min-width: 64rem)";
// Maskot pemenang terus melompat kegirangan selama panel hasil tampil; satu lompatan tiga kali tiap jeda ini.
const VICTORY_CHEER_INTERVAL_MS = 2400;

// Pose maskot arena di luar momen serangan, dilihat dari sisi pemain.
const ARENA_POSE_BY_STATUS: Record<RoundStatus, NusaPose> = {
  open: "calm",
  locked: "asking",
  won: "cheer",
  lost: "surprised",
  "no-winner": "calm",
};

function getArenaPose(
  isAttacking: boolean,
  isHit: boolean,
  restingPose: NusaPose,
): NusaPose {
  if (isHit) return "surprised";
  if (isAttacking) return "cheer";
  return restingPose;
}

const NUSA_MOOD_BY_STATUS: Record<RoundStatus, NusaMood> = {
  open: "idle",
  locked: "think",
  won: "happy",
  lost: "think",
  "no-winner": "idle",
};

type ResultMascotProps = {
  outfit: LanguageCode;
  isWinner: boolean;
  /** Berganti berkala supaya pemenang melompat lagi. */
  cheerKey: number;
  isFacingLeft: boolean;
};

// Di layar hasil, pemenang melompat lalu bersorak dan yang kalah menangis, memakai pose gambar ilustrator.
function ResultMascot({
  outfit,
  isWinner,
  cheerKey,
  isFacingLeft,
}: ResultMascotProps) {
  return (
    <div className={`mx-auto w-[78%] ${isFacingLeft ? "-scale-x-100" : ""}`}>
      <Nusa
        key={isWinner ? cheerKey : "sad"}
        outfit={outfit}
        mood={isWinner ? "happy" : "sad"}
        isInteractive={false}
        className="w-full"
      />
    </div>
  );
}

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
  /** Busana maskot di arena desktop, sama seperti di ruang tunggu. */
  playerOutfit: NusaOutfit;
  opponentOutfit: NusaOutfit;
  listenForEvents: (listener: RoomEventListener) => () => void;
  isOpponentConnected: boolean;
};

export function DuelMatch({
  roomCode,
  languageCode,
  player,
  opponent,
  playerOutfit,
  opponentOutfit,
  listenForEvents,
  isOpponentConnected,
}: DuelMatchProps) {
  const isWideScreen = useMediaQuery(WIDE_SCREEN_QUERY);
  // Hanya duel pertama melawan Bot Latihan yang menampilkan tur otomatis, karena Ronde-nya bisa ditahan.
  // Arena sengaja tidak punya tombol putar ulang agar tur tidak muncul saat duel berlangsung.
  const tour = useGameTour({
    learnerId: player.id,
    context: "duel-match",
    canAutoStart: opponent.isBot,
  });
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
    canStart: !tour.isHoldingStart,
  });

  // Di arena desktop pihak yang kalah (karena HP habis, HP lebih sedikit, atau keluar) jatuh dulu
  // sebelum layar hasil muncul. Seri tidak punya pihak yang jatuh.
  const endOutcome = matchEnd?.results[player.id]?.outcome;
  const loserId =
    endOutcome === "lose"
      ? player.id
      : endOutcome === "win"
        ? opponent.id
        : null;
  const hasDefeatScene = isWideScreen && loserId !== null;
  const [isDefeatSceneOver, setIsDefeatSceneOver] = useState(false);
  useEffect(() => {
    if (!hasDefeatScene) return;
    const timer = window.setTimeout(
      () => setIsDefeatSceneOver(true),
      DEFEAT_SCENE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [hasDefeatScene]);

  // Setelah adegan kalah, layar perayaan tampil sebentar, lalu hasil muncul di arena yang sama;
  // yang menang terus bersorak dan yang kalah sedih.
  const ownResult = matchEnd?.results[player.id];
  const [isCelebrationOver, setIsCelebrationOver] = useState(false);
  const isMatchSettled =
    ownResult !== undefined && (!hasDefeatScene || isDefeatSceneOver);
  const isCelebrating = isMatchSettled && !isCelebrationOver;
  const shownResult = isMatchSettled && isCelebrationOver ? ownResult : null;
  const victoryCheerCount = useRepeatingCount(
    isMatchSettled && loserId !== null,
    VICTORY_CHEER_INTERVAL_MS,
  );
  const isPreviewing = !question && tour.isHoldingStart;
  const shownQuestion =
    question ?? (isPreviewing ? TOUR_PREVIEW_QUESTION : null);
  if (!shownQuestion && !isMatchSettled) return <FocusPlaceholder />;

  const status = getRoundStatus(state, player.id);
  // Selama adegan kalah soal terakhir tetap tampil, tapi timer berhenti dan jawaban tidak bisa dipilih.
  const isAnswering = state.phase === "answering" && !isPreviewing && !matchEnd;

  const isSelfAttacking = attackerId === player.id;
  const isOpponentAttacking = attackerId === opponent.id;
  const reactionKey = `${state.roundNumber}-${state.phase}-${loserId ?? ""}-${victoryCheerCount}`;

  return (
    <main
      className={`mx-auto flex min-h-dvh w-full max-w-content flex-col lg:relative lg:isolate lg:block lg:max-w-none lg:overflow-hidden ${attackerId ? "lg:motion-safe:animate-arena-shake" : ""}`}
    >
      <h1 className="sr-only">{text.title}</h1>
      {isCelebrating && ownResult && (
        <MatchCelebration
          outcome={ownResult.outcome}
          languageCode={languageCode}
          onLeave={() => {}}
          onFinish={() => setIsCelebrationOver(true)}
        />
      )}
      {isWideScreen && <LobbyLandscape languageCode={languageCode} isBlurred />}
      {!isMatchSettled && (
        <div className="absolute top-6 right-8 z-20 hidden items-center gap-3 lg:flex">
          <LeaveMatch className="inline-flex min-h-12 cursor-pointer items-center rounded-full border-2 border-card bg-card/95 px-4 text-sm font-extrabold text-heading shadow-[0_4px_0_var(--color-heading)] transition-colors hover:bg-highlight" />
        </div>
      )}
      {/* Lawan tetap di kanan saat hasil tampil, dengan wajah sesuai hasilnya. */}
      <PlayerPanel
        side="opponent"
        name={opponent.name}
        level={opponent.level}
        health={state.health[opponent.id]}
        avatar={<OpponentAvatar opponent={opponent} />}
        arenaMascot={
          isWideScreen &&
          (loserId === opponent.id && !isMatchSettled ? (
            <FallingMascot outfit={opponentOutfit} isFacingLeft />
          ) : isMatchSettled && loserId !== null ? (
            <ResultMascot
              outfit={languageCode}
              isWinner={loserId === player.id}
              cheerKey={victoryCheerCount}
              isFacingLeft
            />
          ) : (
            <ExpressiveNusa
              outfit={opponentOutfit}
              pose={
                loserId === opponent.id
                  ? "sad"
                  : loserId === player.id
                    ? "cheer"
                    : getArenaPose(isOpponentAttacking, isSelfAttacking, "calm")
              }
              reactionKey={reactionKey}
              className="w-full -scale-x-100"
            />
          ))
        }
        tourTarget="duel-opponent-health"
        isAttacking={isOpponentAttacking}
        isHit={isSelfAttacking}
      />
      {/* Di desktop soal, pilihan jawaban, dan timer berada di tengah agak ke atas, di atas kepala maskot.
          Setelah pertandingan selesai tempatnya diganti gulungan hasil di tengah. */}
      {shownResult ? (
        <MatchResult
          outcome={shownResult.outcome}
          languageCode={languageCode}
          missedWords={shownResult.missedWords}
          playerName={player.name}
          opponentName={opponent.name}
          opponent={
            opponent.isBot ? null : { id: opponent.id, nickname: opponent.name }
          }
        />
      ) : (
        shownQuestion &&
        !isMatchSettled && (
          <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-4 px-4 py-6 lg:absolute lg:inset-x-0 lg:top-[7vh] lg:z-10 lg:max-w-2xl lg:justify-start lg:px-0 lg:py-0">
            <RoundHeader
              roundNumber={state.roundNumber}
              languageName={LANGUAGE_NAMES[languageCode]}
              isTimerRunning={isAnswering}
              onExpire={expireRound}
            />
            <QuestionPanel
              question={shownQuestion}
              languageCode={languageCode}
              selectedOptionIndex={selectedOptionIndex}
              canAnswer={status === "open" && !isPreviewing && !matchEnd}
              isRoundOver={!isAnswering}
              onSelectOption={answerQuestion}
            />
            <RoundHint status={status} opponentName={opponent.name} />
          </div>
        )
      )}
      <PlayerPanel
        side="self"
        name={text.selfName}
        level={player.level}
        health={state.health[player.id]}
        avatar={
          <Nusa
            outfit={languageCode}
            mood={
              isMatchSettled && loserId !== null
                ? loserId === player.id
                  ? "sad"
                  : "happy"
                : NUSA_MOOD_BY_STATUS[status]
            }
            className="w-21 lg:w-36"
          />
        }
        arenaMascot={
          isWideScreen &&
          (loserId === player.id && !isMatchSettled ? (
            <FallingMascot outfit={playerOutfit} isFacingLeft={false} />
          ) : isMatchSettled && loserId !== null ? (
            <ResultMascot
              outfit={languageCode}
              isWinner={loserId === opponent.id}
              cheerKey={victoryCheerCount}
              isFacingLeft={false}
            />
          ) : (
            <ExpressiveNusa
              outfit={playerOutfit}
              pose={
                loserId === player.id
                  ? "sad"
                  : loserId === opponent.id
                    ? "cheer"
                    : getArenaPose(
                        isSelfAttacking,
                        isOpponentAttacking,
                        ARENA_POSE_BY_STATUS[status],
                      )
              }
              reactionKey={reactionKey}
              className="w-full"
            />
          ))
        }
        isAttacking={isSelfAttacking}
        isHit={isOpponentAttacking}
        tourTarget="duel-own-health"
      >
        <LeaveMatch className="min-h-11 self-start text-sm font-bold text-muted underline underline-offset-4 hover:text-heading lg:hidden" />
      </PlayerPanel>
      {attackerId && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 hidden bg-white opacity-0 motion-safe:animate-impact-flash motion-reduce:hidden lg:block"
        />
      )}
      <GameTourOverlay tour={tour} outfit={languageCode} />
    </main>
  );
}
