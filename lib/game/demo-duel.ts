import { ROUND_DURATION_MS, type DuelOutcome } from "./duel";
import type { DemoQuestion } from "./demo-questions";
import { pickInRange, type RandomSource } from "./random";

// Jeda singkat setelah kedua pihak menjawab, cukup untuk melihat benar atau salah lalu lanjut.
export const DEMO_REVEAL_MS = 1_000;
// Nusa menjawab di detik ke-2 sampai ke-8 dengan akurasi 65 sampai 75 persen, dan kadang
// kehabisan waktu, supaya pengunjung bisa menang tetapi juga bisa kalah.
export const DEMO_BOT_DELAY_RANGE_MS = { min: 2_000, max: 8_000 } as const;
export const DEMO_BOT_ACCURACY_RANGE = { min: 0.65, max: 0.75 } as const;
export const DEMO_BOT_TIMEOUT_CHANCE = 0.1;
const BASE_POINTS = 50;
const MAX_SPEED_BONUS = 50;

export type DemoDuelPhase = "answering" | "reveal" | "finished";
export type DemoContestant = "player" | "nusa";

type DemoChoices = Record<DemoContestant, number | null>;

export type DemoDuelState = {
  phase: DemoDuelPhase;
  roundIndex: number;
  scores: Record<DemoContestant, number>;
  choices: DemoChoices;
  /** Pilihan tiap ronde yang sudah selesai, untuk rekap kata di layar hasil. */
  history: readonly DemoChoices[];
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
    history: [],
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
  const history = [...state.history, state.choices];
  const isLastRound = state.roundIndex >= questionCount - 1;
  if (isLastRound) return { ...state, history, phase: "finished" };
  return {
    ...state,
    history,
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

export type DemoBotPlan =
  { kind: "answer"; delayMs: number; isCorrect: boolean } | { kind: "timeout" };

/** Rencana Nusa untuk satu ronde: kapan menjawab dan apakah benar, atau tidak menjawab sama sekali. */
export function planDemoBotAnswer(random: RandomSource): DemoBotPlan {
  if (random() < DEMO_BOT_TIMEOUT_CHANCE) return { kind: "timeout" };
  const delayMs = Math.round(pickInRange(DEMO_BOT_DELAY_RANGE_MS, random));
  const accuracy = pickInRange(DEMO_BOT_ACCURACY_RANGE, random);
  return { kind: "answer", delayMs, isCorrect: random() < accuracy };
}

/** Bot memilih jawaban benar atau salah sesuai rencana planDemoBotAnswer. */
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

export type DemoRecapItem = {
  prompt: string;
  meaning: string;
  isPlayerCorrect: boolean;
};

/** Kata atau kalimat dari tiap ronde beserta artinya, dan apakah pemain menjawabnya dengan benar. */
export function buildDemoRecap(
  questions: readonly DemoQuestion[],
  history: DemoDuelState["history"],
): DemoRecapItem[] {
  return history.map((choices, roundIndex) => {
    const question = questions[roundIndex];
    return {
      prompt: question.prompt,
      meaning: question.options[question.correctOptionIndex],
      isPlayerCorrect: choices.player === question.correctOptionIndex,
    };
  });
}
