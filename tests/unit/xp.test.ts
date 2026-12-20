import { describe, expect, it } from "vitest";
import {
  getAiPracticeXp,
  getDuelXpReward,
  getLessonReward,
  getLessonXp,
  getLevelProgress,
  getLevelUp,
} from "@/lib/xp";

describe("getLevelProgress", () => {
  it.each([
    [0, { level: 1, xpIntoLevel: 0, xpForNextLevel: 100 }],
    [99, { level: 1, xpIntoLevel: 99, xpForNextLevel: 100 }],
    [100, { level: 2, xpIntoLevel: 0, xpForNextLevel: 150 }],
    [249, { level: 2, xpIntoLevel: 149, xpForNextLevel: 150 }],
    [250, { level: 3, xpIntoLevel: 0, xpForNextLevel: 200 }],
    [320, { level: 3, xpIntoLevel: 70, xpForNextLevel: 200 }],
    [562, { level: 4, xpIntoLevel: 112, xpForNextLevel: 250 }],
  ])("turns %i XP into the right level", (totalXp, progress) => {
    expect(getLevelProgress(totalXp)).toEqual(progress);
  });
});

describe("getDuelXpReward", () => {
  it.each([
    ["win", 15],
    ["lose", 5],
    ["draw", 5],
  ] as const)("rewards a %s with %i XP", (outcome, xp) => {
    expect(getDuelXpReward(outcome)).toBe(xp);
  });
});

describe("getLessonXp", () => {
  it("gives 20 XP for finishing a lesson", () => {
    expect(getLessonXp(5, 6)).toEqual({
      completion: 20,
      perfectBonus: 0,
      total: 20,
    });
  });

  it("adds 10 XP when every question was right", () => {
    expect(getLessonXp(6, 6)).toEqual({
      completion: 20,
      perfectBonus: 10,
      total: 30,
    });
  });

  it("still gives the completion XP when everything was wrong", () => {
    expect(getLessonXp(0, 6).total).toBe(20);
  });
});

describe("getLevelUp", () => {
  it("returns the new level when the XP crosses the threshold", () => {
    expect(getLevelUp(440, 10)).toBe(4);
    expect(getLevelUp(440, 30)).toBe(4);
  });

  it("returns null while the XP stays below the threshold", () => {
    expect(getLevelUp(440, 9)).toBeNull();
    expect(getLevelUp(0, 20)).toBeNull();
  });

  it("returns the final level when one gain crosses several thresholds", () => {
    expect(getLevelUp(90, 300)).toBe(3);
  });
});

describe("getAiPracticeXp", () => {
  it("gives 15 XP once at least three Tugas Bicara are completed", () => {
    expect(getAiPracticeXp(0)).toBe(0);
    expect(getAiPracticeXp(2)).toBe(0);
    expect(getAiPracticeXp(3)).toBe(15);
    expect(getAiPracticeXp(5)).toBe(15);
  });
});

describe("getLessonReward", () => {
  const firstTry = { isUnitTest: false, wasCompleted: false };

  it("passes an ordinary lesson whatever the score and pays 20 XP", () => {
    expect(
      getLessonReward({ ...firstTry, correctCount: 1, questionCount: 8 }),
    ).toEqual({
      isPassed: true,
      xp: { completion: 20, perfectBonus: 0, total: 20 },
    });
  });

  it("adds the perfect bonus on a perfect first completion", () => {
    expect(
      getLessonReward({ ...firstTry, correctCount: 8, questionCount: 8 }).xp
        .total,
    ).toBe(30);
  });

  it("pays nothing when the lesson was already completed", () => {
    expect(
      getLessonReward({
        isUnitTest: false,
        wasCompleted: true,
        correctCount: 8,
        questionCount: 8,
      }),
    ).toEqual({
      isPassed: true,
      xp: { completion: 0, perfectBonus: 0, total: 0 },
    });
  });

  it.each([
    [4, 5, true, 20],
    [3, 5, false, 0],
    [7, 9, false, 0],
    [8, 10, true, 20],
  ])(
    "passes a unit test with %i of %i only from 80%%",
    (correctCount, questionCount, isPassed, total) => {
      const reward = getLessonReward({
        isUnitTest: true,
        wasCompleted: false,
        correctCount,
        questionCount,
      });
      expect(reward.isPassed).toBe(isPassed);
      expect(reward.xp.total).toBe(total);
    },
  );
});
