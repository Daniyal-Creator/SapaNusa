import { useCallback, useEffect, useReducer, useState } from "react";
import {
  advanceDuelMatch,
  answerDuelRound,
  forfeitDuelOpponent,
  settleDuelBot,
  startDuelMatch,
} from "@/lib/adapters/duel";
import type { RoomEventListener } from "@/lib/adapters/realtime";
import { createDuel, isLocked, reduceDuel } from "@/lib/game/duel";
import {
  DUEL_EVENTS,
  matchEndSchema,
  roundLockedSchema,
  roundResultSchema,
  roundStartSchema,
  type DuelProgress,
  type MatchEnd,
  type RoundStart,
} from "@/lib/game/duel-events";

const ROUND_RESULT_PAUSE_MS = 1_600;
// Lawan yang hilang dari Room lebih lama dari ini dianggap menyerah (PRD G1.5).
export const DISCONNECT_FORFEIT_MS = 15_000;
// Jeda kecil agar rencana bot pasti sudah jatuh tempo menurut jam server.
const BOT_SETTLE_MARGIN_MS = 150;
// Server menolak pindah Ronde bila waktunya belum habis menurut jam server, atau jaringan gagal; coba lagi sebentar kemudian.
const ADVANCE_RETRY_MS = 800;

// Kunci jawaban baru diketahui setelah server mengumumkan hasil Ronde.
export type RoundQuestion = RoundStart & { correctOptionIndex: number | null };

type UseDuelMatchOptions = {
  roomCode: string;
  playerId: string;
  opponentId: string;
  listenForEvents: (listener: RoomEventListener) => () => void;
  isOpponentConnected: boolean;
  // False selama tur pertama masih tampil: Ronde pertama baru diminta ke server setelah tur selesai.
  canStart: boolean;
};

type Selection = {
  roundNumber: number;
  optionIndex: number;
  // Null sampai server menilai jawaban.
  isCorrect: boolean | null;
};

// Semua hasil ditentukan server (tech-spec 6.3). Perangkat ini hanya menampilkan event dan jawaban route.
export function useDuelMatch({
  roomCode,
  playerId,
  opponentId,
  listenForEvents,
  isOpponentConnected,
  canStart,
}: UseDuelMatchOptions) {
  const [state, dispatch] = useReducer(
    reduceDuel,
    [playerId, opponentId] as const,
    createDuel,
  );
  const [questions, setQuestions] = useState<Record<number, RoundQuestion>>({});
  const [matchEnd, setMatchEnd] = useState<MatchEnd | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [startAttempt, setStartAttempt] = useState(0);
  const [advanceAttempt, setAdvanceAttempt] = useState(0);
  const { phase, roundNumber } = state;

  const applyProgress = useCallback((progress: DuelProgress) => {
    if ("matchEnd" in progress) {
      setMatchEnd(progress.matchEnd);
      return;
    }
    const { round } = progress;
    setQuestions((current) =>
      current[round.round]
        ? current
        : { ...current, [round.round]: { ...round, correctOptionIndex: null } },
    );
    dispatch({ type: "start-round", roundNumber: round.round });
  }, []);

  const applyRoundResult = useCallback(
    (result: {
      round: number;
      winnerId: string | null;
      correctOptionIndex: number;
    }) => {
      setQuestions((current) => {
        const question = current[result.round];
        return question
          ? {
              ...current,
              [result.round]: {
                ...question,
                correctOptionIndex: result.correctOptionIndex,
              },
            }
          : current;
      });
      dispatch(
        result.winnerId
          ? {
              type: "answer",
              playerId: result.winnerId,
              isCorrect: true,
              elapsedMs: 0,
            }
          : { type: "timeout" },
      );
    },
    [],
  );

  const handleRoomEvent = useCallback<RoomEventListener>(
    (name, payload) => {
      if (name === DUEL_EVENTS.roundStart) {
        const round = roundStartSchema.safeParse(payload);
        if (round.success) applyProgress({ round: round.data });
      } else if (name === DUEL_EVENTS.roundLocked) {
        const locked = roundLockedSchema.safeParse(payload);
        if (locked.success) {
          dispatch({
            type: "answer",
            playerId: locked.data.playerId,
            isCorrect: false,
            elapsedMs: 0,
          });
        }
      } else if (name === DUEL_EVENTS.roundResult) {
        const result = roundResultSchema.safeParse(payload);
        if (result.success) applyRoundResult(result.data);
      } else if (name === DUEL_EVENTS.matchEnd) {
        const end = matchEndSchema.safeParse(payload);
        if (end.success) setMatchEnd(end.data);
      }
    },
    [applyProgress, applyRoundResult],
  );

  useEffect(
    () => listenForEvents(handleRoomEvent),
    [listenForEvents, handleRoomEvent],
  );

  // Kedua pemain memanggil start; server hanya membuat soal sekali dan mengembalikan Ronde yang berjalan.
  useEffect(() => {
    if (!canStart) return;
    let retryId: ReturnType<typeof setTimeout> | undefined;
    startDuelMatch(roomCode).then(applyProgress, () => {
      retryId = setTimeout(
        () => setStartAttempt((attempt) => attempt + 1),
        ADVANCE_RETRY_MS,
      );
    });
    return () => clearTimeout(retryId);
  }, [roomCode, applyProgress, startAttempt, canStart]);

  // Jeda setelah Ronde selesai agar Serangan sempat terlihat, lalu minta Ronde berikutnya ke server.
  useEffect(() => {
    if (phase !== "round-over") return;
    const timeoutId = setTimeout(
      () =>
        advanceDuelMatch(roomCode, roundNumber).then(applyProgress, () =>
          setTimeout(
            () => setAdvanceAttempt((attempt) => attempt + 1),
            ADVANCE_RETRY_MS,
          ),
        ),
      ROUND_RESULT_PAUSE_MS,
    );
    return () => clearTimeout(timeoutId);
  }, [phase, roundNumber, roomCode, applyProgress, advanceAttempt]);

  // Bot Latihan menjawab di server; perangkat ini meminta server menerapkannya tepat pada waktu rencana bot.
  const botAnswerMs = questions[roundNumber]?.botAnswerMs;
  useEffect(() => {
    if (phase !== "answering" || botAnswerMs === undefined) return;
    const timeoutId = setTimeout(
      () =>
        settleDuelBot(roomCode).then(
          (events) =>
            events.forEach(({ name, payload }) =>
              handleRoomEvent(name, payload),
            ),
          () => undefined,
        ),
      botAnswerMs + BOT_SETTLE_MARGIN_MS,
    );
    return () => clearTimeout(timeoutId);
  }, [phase, roundNumber, botAnswerMs, roomCode, handleRoomEvent]);

  useEffect(() => {
    if (isOpponentConnected || matchEnd) return;
    const timeoutId = setTimeout(
      () => forfeitDuelOpponent(roomCode).then(setMatchEnd, () => undefined),
      DISCONNECT_FORFEIT_MS,
    );
    return () => clearTimeout(timeoutId);
  }, [isOpponentConnected, matchEnd, roomCode]);

  function answerQuestion(optionIndex: number) {
    if (phase !== "answering" || isLocked(state, playerId)) return;
    const pending = { roundNumber, optionIndex, isCorrect: null };
    setSelection(pending);
    answerDuelRound(roomCode, roundNumber, optionIndex).then(
      ({ isCorrect }) => {
        setSelection({ ...pending, isCorrect });
        dispatch({ type: "answer", playerId, isCorrect, elapsedMs: 0 });
      },
      () => setSelection(null),
    );
  }

  const expireRound = useCallback(() => dispatch({ type: "timeout" }), []);

  const roundSelection =
    selection?.roundNumber === roundNumber ? selection : null;

  return {
    state,
    question: questions[roundNumber],
    matchEnd,
    selectedOptionIndex: roundSelection?.optionIndex ?? null,
    isAnswerCorrect: roundSelection?.isCorrect ?? null,
    attackerId: phase === "round-over" ? state.roundWinnerId : null,
    answerQuestion,
    expireRound,
  };
}
