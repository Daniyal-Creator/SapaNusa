"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import { planBotAnswer } from "@/lib/game/bot";
import {
  createDemoDuel,
  DEMO_BOT_LEVEL,
  DEMO_REVEAL_MS,
  pickBotOption,
  reduceDemoDuel,
  type DemoDuelEvent,
  type DemoDuelState,
} from "@/lib/game/demo-duel";
import type { DemoQuestion } from "@/lib/game/demo-questions";

// Demo berjalan sepenuhnya di perangkat karena skornya tidak disimpan ke mana pun.
export function useDemoDuel(questions: readonly DemoQuestion[]) {
  const [state, dispatch] = useReducer(
    (current: DemoDuelState, event: DemoDuelEvent) =>
      reduceDemoDuel(current, event, questions),
    undefined,
    createDemoDuel,
  );
  const roundStartedAtRef = useRef(0);
  const isAnswering = state.phase === "answering";
  const question = questions[state.roundIndex];

  useEffect(() => {
    if (!isAnswering) return;
    roundStartedAtRef.current = Date.now();
    const plan = planBotAnswer(DEMO_BOT_LEVEL, Math.random);
    const timeoutId = setTimeout(
      () =>
        dispatch({
          type: "answer",
          contestant: "nusa",
          optionIndex: pickBotOption(question, plan.isCorrect, Math.random),
          elapsedMs: plan.delayMs,
        }),
      plan.delayMs,
    );
    return () => clearTimeout(timeoutId);
  }, [isAnswering, question]);

  useEffect(() => {
    if (state.phase !== "reveal") return;
    const timeoutId = setTimeout(
      () => dispatch({ type: "next-round" }),
      DEMO_REVEAL_MS,
    );
    return () => clearTimeout(timeoutId);
  }, [state.phase]);

  const answer = useCallback((optionIndex: number) => {
    dispatch({
      type: "answer",
      contestant: "player",
      optionIndex,
      elapsedMs: Date.now() - roundStartedAtRef.current,
    });
  }, []);

  const expireRound = useCallback(() => dispatch({ type: "timeout" }), []);

  return { state, question, answer, expireRound };
}
