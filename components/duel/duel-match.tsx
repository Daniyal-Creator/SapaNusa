"use client";

import { useEffect, useState } from "react";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { Nusa } from "@/components/nusa/nusa";
import { GameTourOverlay } from "@/components/guide/game-tour-overlay";
import { LobbyLandscape } from "@/components/room/lobby-landscape";
import { FocusPlaceholder } from "@/components/shell/focus-placeholder";
import { MusicToggle } from "@/components/ui/music-toggle";
import { useDuelMatch, type RoundQuestion } from "@/hooks/use-duel-match";
import { useGameTour } from "@/hooks/use-game-tour";
import { useHitSound } from "@/hooks/use-hit-sound";
import type { KerisState } from "@/hooks/use-nusa-puppet";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useRepeatingCount } from "@/hooks/use-repeating-count";
import type { RoomEventListener } from "@/lib/adapters/realtime";
import { getRoundStatus, type RoundStatus } from "@/lib/game/duel";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { isArticulatedOutfit, type NusaOutfit } from "@/lib/nusa-outfit";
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

// Di layar lebar keris dilempar ke lawan; di HP maskot menyerang dari dekat dengan keris di tangan.
const WIDE_SCREEN_QUERY = "(min-width: 64rem)";
// Sama dengan jeda animasi kilat benturan (keris dilempar) dan guncangan serangan dekat di globals.css.
const KERIS_IMPACT_MS = 900;
const MELEE_IMPACT_MS = 450;

// Soal contoh selama tur pertama; tidak bisa dijawab dan bukan Ronde dari server.
const TOUR_PREVIEW_QUESTION: RoundQuestion = {
  round: 1,
  direction: "to-regional",
  prompt: UI_TEXT.gameTour.previewQuestion.prompt,
  options: [...UI_TEXT.gameTour.previewQuestion.options],
  correctOptionIndex: null,
};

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

// Di HP maskot selalu siap menebas (ruang gambarnya diperluas), lalu menebas saat menyerang.
function getKerisState(
  isAttacking: boolean,
  isWideScreen: boolean,
): KerisState | undefined {
  if (isWideScreen) return undefined;
  return isAttacking ? "swinging" : "sheathed";
}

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

type DuelMatchProps = {
  roomCode: string;
  languageCode: LanguageCode;
  player: DuelPlayer;
  opponent: DuelPlayer;
  /** Busana maskot di arena, sama seperti di ruang tunggu. */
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
    isAnswerCorrect,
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

  // Di arena pihak yang kalah (karena HP habis, HP lebih sedikit, atau keluar) jatuh dulu
  // sebelum layar hasil muncul. Seri tidak punya pihak yang jatuh.
  const endOutcome = matchEnd?.results[player.id]?.outcome;
  const loserId =
    endOutcome === "lose"
      ? player.id
      : endOutcome === "win"
        ? opponent.id
        : null;
  const hasDefeatScene = loserId !== null;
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
  useHitSound(
    attackerId === player.id ? String(state.roundNumber) : null,
    isWideScreen ? KERIS_IMPACT_MS : MELEE_IMPACT_MS,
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
      className={`relative isolate mx-auto flex min-h-dvh w-full max-w-content flex-col overflow-x-clip lg:block lg:max-w-none lg:overflow-hidden ${attackerId ? "max-lg:motion-safe:animate-melee-shake lg:motion-safe:animate-arena-shake" : ""}`}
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
      <LobbyLandscape languageCode={languageCode} isBlurred />
      {!isMatchSettled && (
        <div className="z-20 flex justify-end gap-2 px-4 pt-3 lg:absolute lg:top-6 lg:right-8 lg:p-0">
          <MusicToggle className="size-11! border-2! border-card! bg-card/95! text-heading! shadow-[0_4px_0_var(--color-heading)] lg:size-12!" />
          <LeaveMatch className="inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 border-card bg-card/95 px-4 text-sm font-extrabold text-heading shadow-[0_4px_0_var(--color-heading)] transition-colors hover:bg-highlight lg:min-h-12" />
        </div>
      )}
      {/* Di desktop soal, pilihan jawaban, dan timer berada di tengah agak ke atas, di atas kepala maskot.
          Setelah pertandingan selesai tempatnya diganti gulungan hasil di tengah. Di HP soal berada di atas panggung maskot. */}
      {shownResult ? (
        <MatchResult
          outcome={shownResult.outcome}
          languageCode={languageCode}
          missedWords={shownResult.missedWords}
          playerName={player.name}
          opponentName={opponent.name}
          playerOutfit={playerOutfit}
          opponent={
            opponent.isBot ? null : { id: opponent.id, nickname: opponent.name }
          }
        />
      ) : (
        shownQuestion &&
        !isMatchSettled && (
          <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-3 px-4 py-3 lg:absolute lg:inset-x-0 lg:top-[7vh] lg:z-10 lg:max-w-2xl lg:justify-start lg:px-0 lg:py-0">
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
              isAnswerCorrect={isAnswerCorrect}
              canAnswer={status === "open" && !isPreviewing && !matchEnd}
              isRoundOver={!isAnswering}
              onSelectOption={answerQuestion}
            />
            <RoundHint status={status} opponentName={opponent.name} />
          </div>
        )
      )}
      {/* Panggung maskot: di HP berjajar di bawah soal, di desktop tiap panel berdiri sendiri di pojok bawah. */}
      <div className="mt-auto flex items-end justify-between px-3 pb-4 [--duel-mascot-width:min(40vw,19dvh,11rem)] lg:contents">
        <PlayerPanel
          side="self"
          name={text.selfName}
          level={player.level}
          health={state.health[player.id]}
          arenaMascot={
            loserId === player.id && !isMatchSettled ? (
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
                keris={getKerisState(isSelfAttacking, isWideScreen)}
                className="w-full"
              />
            )
          }
          isAttacking={isSelfAttacking}
          isHit={isOpponentAttacking}
          canSwingKeris={isArticulatedOutfit(playerOutfit)}
          tourTarget="duel-own-health"
        />
        {/* Lawan tetap di kanan saat hasil tampil, dengan wajah sesuai hasilnya. */}
        <PlayerPanel
          side="opponent"
          name={opponent.name}
          level={opponent.level}
          health={state.health[opponent.id]}
          arenaMascot={
            loserId === opponent.id && !isMatchSettled ? (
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
                      : getArenaPose(
                          isOpponentAttacking,
                          isSelfAttacking,
                          "calm",
                        )
                }
                reactionKey={reactionKey}
                keris={getKerisState(isOpponentAttacking, isWideScreen)}
                className="w-full -scale-x-100"
              />
            )
          }
          tourTarget="duel-opponent-health"
          isAttacking={isOpponentAttacking}
          isHit={isSelfAttacking}
          canSwingKeris={isArticulatedOutfit(opponentOutfit)}
        />
      </div>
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
