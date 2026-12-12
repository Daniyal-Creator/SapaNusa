import { ROUND_DURATION_MS, type DuelOutcome } from "./duel";
import type { DemoQuestion } from "./demo-questions";
import type { RandomSource } from "./random";

// Bot demo memakai Level paling mudah supaya pengunjung baru berpeluang menang.
export const DEMO_BOT_LEVEL = 1;
export const DEMO_REVEAL_MS = 1_800;
const BASE_POINTS = 50;
const MAX_SPEED_BONUS = 50;

export type DemoDuelPhase = "answering" | "reveal" | "finished";
export type DemoContestant = "player" | "nusa";

export type DemoDuelState = {
  phase: DemoDuelPhase;
  roundIndex: number;
  scores: Record<DemoContestant, number>;
  choices: Record<DemoContestant, number | null>;
};

export type DemoDuelEvent =
  | {
      type: "answer";
      contestant: DemoContestant;
      optionIndex: number;
      elapsedMs: number;
    }
  | { type: "timeout" }
  | { type: "next-round" };

export function createDemoDuel(): DemoDuelState {
  return {
    phase: "answering",
    roundIndex: 0,
    scores: { player: 0, nusa: 0 },
    choices: { player: null, nusa: null },
  };
}

/** Jawaban benar dapat poin dasar plus bonus yang mengecil seiring waktu berjalan. */
export function scoreDemoAnswer(isCorrect: boolean, elapsedMs: number): number {
  if (!isCorrect) return 0;
  const timeLeftRatio = Math.max(0, 1 - elapsedMs / ROUND_DURATION_MS);
  return BASE_POINTS + Math.round(MAX_SPEED_BONUS * timeLeftRatio);
}

function applyAnswer(
  state: DemoDuelState,
  event: Extract<DemoDuelEvent, { type: "answer" }>,
  question: DemoQuestion,
): DemoDuelState {
  if (state.phase !== "answering" || state.choices[event.contestant] !== null) {
    return state;
  }
  const isCorrect = event.optionIndex === question.correctOptionIndex;
  const choices = { ...state.choices, [event.contestant]: event.optionIndex };
  const scores = {
    ...state.scores,
    [event.contestant]:
      state.scores[event.contestant] +
      scoreDemoAnswer(isCorrect, event.elapsedMs),
  };
  const bothAnswered = choices.player !== null && choices.nusa !== null;

  return {
    ...state,
    choices,
    scores,
    phase: bothAnswered ? "reveal" : "answering",
  };
}

function goToNextRound(
  state: DemoDuelState,
  questionCount: number,
): DemoDuelState {
  if (state.phase !== "reveal") return state;
  const isLastRound = state.roundIndex >= questionCount - 1;
  if (isLastRound) return { ...state, phase: "finished" };
  return {
    ...state,
    phase: "answering",
    roundIndex: state.roundIndex + 1,
    choices: { player: null, nusa: null },
  };
}

export function reduceDemoDuel(
  state: DemoDuelState,
  event: DemoDuelEvent,
  questions: readonly DemoQuestion[],
): DemoDuelState {
  switch (event.type) {
    case "answer":
      return applyAnswer(state, event, questions[state.roundIndex]);
    case "timeout":
      return state.phase === "answering"
        ? { ...state, phase: "reveal" }
        : state;
    case "next-round":
      return goToNextRound(state, questions.length);
  }
}

export function getDemoOutcome(scores: DemoDuelState["scores"]): DuelOutcome {
  if (scores.player > scores.nusa) return "win";
  if (scores.player < scores.nusa) return "lose";
  return "draw";
}

/** Bot memilih jawaban benar atau salah sesuai rencana planBotAnswer. */
export function pickBotOption(
  question: DemoQuestion,
  isCorrect: boolean,
  random: RandomSource,
): number {
  if (isCorrect) return question.correctOptionIndex;
  const wrongIndexes = question.options
    .map((_, index) => index)
    .filter((index) => index !== question.correctOptionIndex);
  return wrongIndexes[Math.floor(random() * wrongIndexes.length)];
}
