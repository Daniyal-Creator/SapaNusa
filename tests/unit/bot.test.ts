import { describe, expect, it } from "vitest";
import { planBotAnswer } from "@/lib/game/bot";

const FASTEST_DELAY_MS = 3_000;
const SLOWEST_DELAY_MS = 7_000;

function randomFrom(...values: number[]) {
  let nextIndex = 0;
  return () => values[nextIndex++ % values.length];
}

describe("planBotAnswer", () => {
  it.each([0, 1, 5, 10, 40])(
    "answers within 3 to 7 seconds at level %i",
    (level) => {
      const quickest = planBotAnswer(level, () => 0);
      const slowest = planBotAnswer(level, () => 0.999);

      expect(quickest.delayMs).toBeGreaterThanOrEqual(FASTEST_DELAY_MS);
      expect(slowest.delayMs).toBeLessThanOrEqual(SLOWEST_DELAY_MS);
    },
  );

  it("answers faster when the level is higher", () => {
    const beginner = planBotAnswer(1, () => 0);
    const expert = planBotAnswer(10, () => 0);

    expect(beginner.delayMs).toBe(5_000);
    expect(expert.delayMs).toBe(FASTEST_DELAY_MS);
  });

  it("answers correctly more often when the level is higher", () => {
    const draw = [0, 0.7];

    expect(planBotAnswer(1, randomFrom(...draw)).isCorrect).toBe(false);
    expect(planBotAnswer(10, randomFrom(...draw)).isCorrect).toBe(true);
  });

  it("is correct only while the draw stays under its accuracy", () => {
    expect(planBotAnswer(1, randomFrom(0, 0.59)).isCorrect).toBe(true);
    expect(planBotAnswer(1, randomFrom(0, 0.6)).isCorrect).toBe(false);
  });

  it("treats levels outside the range like the nearest end", () => {
    const random = () => 0.3;

    expect(planBotAnswer(-3, random)).toEqual(planBotAnswer(1, random));
    expect(planBotAnswer(99, random)).toEqual(planBotAnswer(10, random));
  });
});
