import { getLevelProgress, type LevelProgress } from "@/lib/xp";
import type { Question } from "@/lib/validators/question";

const FULL_PERCENT = 100;
export const RECAP_BLANK = "___";

export type RecapCounts = { correctCount: number; wrongCount: number };

export function getRecapCounts(results: boolean[]): RecapCounts {
  const correctCount = results.filter(Boolean).length;
  return { correctCount, wrongCount: results.length - correctCount };
}

export type LevelBarProgress = {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  startPercent: number;
  endPercent: number;
  isLevelUp: boolean;
};

function toPercent({ xpIntoLevel, xpForNextLevel }: LevelProgress): number {
  return Math.round((xpIntoLevel / xpForNextLevel) * FULL_PERCENT);
}

// Saat naik level, bilah dimulai dari kosong agar terlihat terisi di level yang baru.
export function getLevelBarProgress(
  xpBefore: number,
  xpEarned: number,
): LevelBarProgress {
  const before = getLevelProgress(xpBefore);
  const after = getLevelProgress(xpBefore + xpEarned);
  const isLevelUp = after.level > before.level;

  return {
    ...after,
    startPercent: isLevelUp ? 0 : toPercent(before),
    endPercent: toPercent(after),
    isLevelUp,
  };
}

/** Teks soal di rekap. Soal ucapan memakai artinya agar kalimat jawabannya tidak terbuka. */
export function getRecapPrompt(question: Question): string {
  switch (question.type) {
    case "multiple_choice":
    case "arrange":
      return question.prompt;
    case "fill_blank": {
      const { before, after } = question.payload;
      return [before, RECAP_BLANK, after].filter(Boolean).join(" ");
    }
    case "speak":
      return question.payload.translation;
  }
}

export type AnswerReveal =
  | { kind: "options"; options: string[]; correctIndex: number }
  | { kind: "sentence"; sentence: string };

export function getAnswerReveal(question: Question): AnswerReveal {
  switch (question.type) {
    case "multiple_choice":
    case "fill_blank":
      return {
        kind: "options",
        options: question.payload.options,
        correctIndex: question.answer.optionIndex,
      };
    case "arrange":
      return { kind: "sentence", sentence: question.answer.words.join(" ") };
    case "speak":
      return { kind: "sentence", sentence: question.prompt };
  }
}
