import type { DuelOutcome } from "@/lib/game/duel";
import type { RoleplayOutcome } from "@/lib/game/room";

export const LESSON_XP_REWARD = 20;
const PERFECT_LESSON_XP_BONUS = 10;
export const DUEL_WIN_XP_REWARD = 15;
const DUEL_LOSS_XP_REWARD = 5;
const AI_PRACTICE_XP_REWARD = 15;
// Latihan Bicara memberi XP hanya bila sebagian besar dari lima Tugas Bicara benar-benar diselesaikan.
export const MIN_AI_PRACTICE_TASKS = 3;
export const ROLEPLAY_XP_REWARD = 25;

const BASE_XP_PER_LEVEL = 100;
const EXTRA_XP_PER_LEVEL = 50;

export type LevelProgress = {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
};

function getXpForNextLevel(level: number) {
  return BASE_XP_PER_LEVEL + (level - 1) * EXTRA_XP_PER_LEVEL;
}

export function getLevelProgress(totalXp: number): LevelProgress {
  let level = 1;
  let xpIntoLevel = totalXp;

  while (xpIntoLevel >= getXpForNextLevel(level)) {
    xpIntoLevel -= getXpForNextLevel(level);
    level += 1;
  }

  return { level, xpIntoLevel, xpForNextLevel: getXpForNextLevel(level) };
}

/** Total XP bahasa yang dibutuhkan untuk mencapai sebuah Level. */
export function getLevelMinXp(level: number): number {
  let minXp = 0;
  for (let previousLevel = 1; previousLevel < level; previousLevel += 1) {
    minXp += getXpForNextLevel(previousLevel);
  }
  return minXp;
}

// Seri dihitung seperti kalah: xp_events hanya punya sumber duel_win dan duel_lose.
export function getDuelXpReward(outcome: DuelOutcome): number {
  return outcome === "win" ? DUEL_WIN_XP_REWARD : DUEL_LOSS_XP_REWARD;
}

export type LessonXp = {
  completion: number;
  perfectBonus: number;
  total: number;
};

export function getLessonXp(
  correctCount: number,
  questionCount: number,
): LessonXp {
  const perfectBonus =
    correctCount === questionCount ? PERFECT_LESSON_XP_BONUS : 0;

  return {
    completion: LESSON_XP_REWARD,
    perfectBonus,
    total: LESSON_XP_REWARD + perfectBonus,
  };
}

const NO_LESSON_XP: LessonXp = { completion: 0, perfectBonus: 0, total: 0 };
// Tes Unit membuka Unit berikutnya, jadi butuh skor minimal; ambangnya sama dengan Soal Ucapan.
const MIN_UNIT_TEST_SCORE_PERCENT = 80;

export type LessonReward = { isPassed: boolean; xp: LessonXp };

type LessonAttempt = {
  correctCount: number;
  questionCount: number;
  isUnitTest: boolean;
  wasCompleted: boolean;
};

// XP Pelajaran hanya diberikan saat pertama kali tercatat selesai.
export function getLessonReward({
  correctCount,
  questionCount,
  isUnitTest,
  wasCompleted,
}: LessonAttempt): LessonReward {
  const isPassed =
    !isUnitTest ||
    correctCount * 100 >= MIN_UNIT_TEST_SCORE_PERCENT * questionCount;
  const earnsXp = isPassed && !wasCompleted;

  return {
    isPassed,
    xp: earnsXp ? getLessonXp(correctCount, questionCount) : NO_LESSON_XP,
  };
}

// Level baru bila XP tambahan melewati ambang, selain itu null.
export function getLevelUp(currentXp: number, earnedXp: number): number | null {
  const levelBefore = getLevelProgress(currentXp).level;
  const levelAfter = getLevelProgress(currentXp + earnedXp).level;

  return levelAfter > levelBefore ? levelAfter : null;
}

export function getAiPracticeXp(completedTasks: number): number {
  return completedTasks >= MIN_AI_PRACTICE_TASKS ? AI_PRACTICE_XP_REWARD : 0;
}

// Sesi yang berakhir karena 3 Peringatan tidak memberi XP.
export function getRoleplayXp(outcome: RoleplayOutcome): number {
  return outcome === "completed" ? ROLEPLAY_XP_REWARD : 0;
}
