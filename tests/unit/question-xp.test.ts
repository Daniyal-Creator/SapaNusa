import { describe, expect, it } from "vitest";
import {
  CORRECT_ANSWER_XP,
  getEffortXp,
  getQuestionXp,
  WRONG_ANSWER_XP,
} from "@/lib/lesson/question-xp";

describe("question xp", () => {
  it("awards XP for both correct answers and effort on wrong answers", () => {
    expect(getQuestionXp(true)).toBe(CORRECT_ANSWER_XP);
    expect(getQuestionXp(false)).toBe(WRONG_ANSWER_XP);
    expect(WRONG_ANSWER_XP).toBeGreaterThan(0);
    expect(CORRECT_ANSWER_XP).toBeGreaterThan(WRONG_ANSWER_XP);
  });

  it("calculates effort XP safely for non-negative wrong counts", () => {
    expect(getEffortXp(0)).toBe(0);
    expect(getEffortXp(-2)).toBe(0);
    expect(getEffortXp(3)).toBe(3 * WRONG_ANSWER_XP);
  });
});
