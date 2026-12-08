import type { RandomSource } from "./random";

// ID Bot Latihan di winner_id dan locked_ids; bukan akun, jadi tidak mendapat XP.
export const BOT_PLAYER_ID = "bot";

// Bot makin cepat dan teliti sampai Level ini, setelah itu tidak bertambah.
const STRONGEST_BOT_LEVEL = 10;
const SLOWEST_ANSWER_WINDOW_START_MS = 5_000;
const FASTEST_ANSWER_WINDOW_START_MS = 3_000;
const ANSWER_WINDOW_MS = 2_000;
const LOWEST_ACCURACY = 0.6;
const HIGHEST_ACCURACY = 0.85;

type BotAnswerPlan = {
  delayMs: number;
  isCorrect: boolean;
};

function lerp(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
}

function getBotSkill(level: number): number {
  const progress = (level - 1) / (STRONGEST_BOT_LEVEL - 1);
  return Math.min(1, Math.max(0, progress));
}

export function planBotAnswer(
  level: number,
  random: RandomSource,
): BotAnswerPlan {
  const skill = getBotSkill(level);
  const windowStartMs = lerp(
    SLOWEST_ANSWER_WINDOW_START_MS,
    FASTEST_ANSWER_WINDOW_START_MS,
    skill,
  );
  const accuracy = lerp(LOWEST_ACCURACY, HIGHEST_ACCURACY, skill);

  const delayMs = windowStartMs + random() * ANSWER_WINDOW_MS;
  const isCorrect = random() < accuracy;

  return { delayMs, isCorrect };
}
