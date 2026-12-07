import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { VocabularyEntry } from "@/lib/db/vocabulary";
import { planBotAnswer } from "@/lib/game/bot";
import { createDuel, isLocked, reduceDuel } from "@/lib/game/duel";
import { buildDuelQuestions } from "@/lib/game/duel-questions";

const ROUND_RESULT_PAUSE_MS = 1_600;

type UseDuelMatchOptions = {
  vocabulary: VocabularyEntry[];
  playerId: string;
  opponentId: string;
  opponentLevel: number;
};

type Selection = { roundNumber: number; optionIndex: number };

// shortcut: seluruh pertandingan disimulasikan di klien dan jawaban lawan, termasuk teman di Room, memakai perilaku Bot Latihan; server yang menentukan hasil setelah backend dipasang.
export function useDuelMatch({
  vocabulary,
  playerId,
  opponentId,
  opponentLevel,
}: UseDuelMatchOptions) {
  const [questions] = useState(() =>
    buildDuelQuestions(vocabulary, Math.random),
  );
  const [state, dispatch] = useReducer(
    reduceDuel,
    [playerId, opponentId] as const,
    createDuel,
  );
  const [selection, setSelection] = useState<Selection | null>(null);
  const roundStartedAtRef = useRef(0);
  const { phase, roundNumber } = state;

  useEffect(() => {
    if (phase !== "answering") return;
    roundStartedAtRef.current = performance.now();
    const plan = planBotAnswer(opponentLevel, Math.random);
    const timeoutId = setTimeout(
      () =>
        dispatch({
          type: "answer",
          playerId: opponentId,
          isCorrect: plan.isCorrect,
          elapsedMs: plan.delayMs,
        }),
      plan.delayMs,
    );
    return () => clearTimeout(timeoutId);
  }, [phase, opponentLevel, opponentId]);

  // Jeda setelah Ronde selesai agar Serangan dan kunci jawaban sempat terlihat.
  useEffect(() => {
    if (phase !== "round-over") return;
    const timeoutId = setTimeout(
      () => dispatch({ type: "next-round" }),
      ROUND_RESULT_PAUSE_MS,
    );
    return () => clearTimeout(timeoutId);
  }, [phase]);

  const question = questions[roundNumber - 1];

  function answerQuestion(optionIndex: number) {
    if (phase !== "answering" || isLocked(state, playerId)) return;
    setSelection({ roundNumber, optionIndex });
    dispatch({
      type: "answer",
      playerId,
      isCorrect: optionIndex === question.correctOptionIndex,
      elapsedMs: performance.now() - roundStartedAtRef.current,
    });
  }

  const expireRound = useCallback(() => dispatch({ type: "timeout" }), []);

  return {
    state,
    questions,
    question,
    selectedOptionIndex:
      selection?.roundNumber === roundNumber ? selection.optionIndex : null,
    attackerId: phase === "round-over" ? state.roundWinnerId : null,
    answerQuestion,
    expireRound,
  };
}
