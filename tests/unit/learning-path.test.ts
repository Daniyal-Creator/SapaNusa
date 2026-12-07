import { describe, expect, it } from "vitest";
import type { Unit } from "@/lib/db/learning";
import { buildLearningPath, getCurrentUnit } from "@/lib/learning-path";

function makeUnit(order: number, completedFlags: boolean[]): Unit {
  return {
    id: `unit-${order}`,
    languageCode: "su",
    order,
    title: `Unit ${order}`,
    lessons: completedFlags.map((isCompleted, index) => ({
      id: `unit-${order}-lesson-${index + 1}`,
      order: index + 1,
      title: `Pelajaran ${index + 1}`,
      description: "",
      xpReward: 20,
      isCompleted,
    })),
  };
}

describe("buildLearningPath", () => {
  it("marks the first unfinished lesson as current and locks the rest", () => {
    const path = buildLearningPath([
      makeUnit(1, [true, true, true]),
      makeUnit(2, [true, false, false]),
      makeUnit(3, [false, false, false]),
    ]);

    expect(path.map((unit) => unit.status)).toEqual([
      "completed",
      "current",
      "locked",
    ]);
    expect(path[1].lessons.map((lesson) => lesson.status)).toEqual([
      "completed",
      "current",
      "locked",
    ]);
    expect(path[1].completedCount).toBe(1);
  });

  it("puts the current lesson at the start of the next unit", () => {
    const path = buildLearningPath([
      makeUnit(1, [true, true]),
      makeUnit(2, [false, false]),
    ]);

    expect(path[1].status).toBe("current");
    expect(path[1].lessons[0].status).toBe("current");
  });

  it("treats the last lesson of each unit as the unit test", () => {
    const [unit] = buildLearningPath([makeUnit(1, [false, false, false])]);

    expect(unit.lessons.map((lesson) => lesson.isUnitTest)).toEqual([
      false,
      false,
      true,
    ]);
  });
});

describe("getCurrentUnit", () => {
  it("returns the unit holding the current lesson", () => {
    const path = buildLearningPath([makeUnit(1, [true]), makeUnit(2, [false])]);

    expect(getCurrentUnit(path)?.id).toBe("unit-2");
  });

  it("falls back to the last unit when everything is completed", () => {
    const path = buildLearningPath([makeUnit(1, [true]), makeUnit(2, [true])]);

    expect(getCurrentUnit(path)?.id).toBe("unit-2");
  });
});
