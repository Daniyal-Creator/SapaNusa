export const CORRECT_ANSWER_XP = 2;
export const WRONG_ANSWER_XP = 1;

export function getQuestionXp(isCorrect: boolean): number {
  return isCorrect ? CORRECT_ANSWER_XP : WRONG_ANSWER_XP;
}

export function getEffortXp(wrongCount: number): number {
  return Math.max(0, wrongCount) * WRONG_ANSWER_XP;
}
