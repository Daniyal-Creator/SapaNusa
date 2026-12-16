import { describe, expect, it } from "vitest";
import {
  COMEBACK_STEPS,
  getComebackStepNumber,
  getNextComebackStep,
} from "@/lib/comeback/dialogue";
import {
  buildSimulatedComeback,
  isComebackSimulation,
} from "@/lib/comeback/simulation";
import {
  buildComebackLessonHref,
  comebackStatusSchema,
  shouldShowComeback,
  toComebackGreeting,
  type ComebackStatus,
} from "@/lib/comeback/status";
import type { Unit } from "@/lib/db/learning";

const LESSON = {
  unitId: "jv-unit-1",
  lessonId: "jv-unit-1-lesson-2",
  title: "Sapaan",
};

const BROKEN_STATUS: ComebackStatus = {
  isStreakBroken: true,
  resumeLesson: LESSON,
};

function buildUnit(completedFlags: boolean[]): Unit {
  return {
    id: "jv-unit-1",
    languageCode: "jv",
    order: 1,
    title: "Kenalan",
    lessons: completedFlags.map((isCompleted, index) => ({
      id: `jv-unit-1-lesson-${index + 1}`,
      order: index + 1,
      title: `Pelajaran ${index + 1}`,
      description: "",
      xpReward: 10,
      isCompleted,
    })),
  };
}

describe("comebackStatusSchema", () => {
  it("accepts a broken Hari Beruntun with the last lesson", () => {
    expect(comebackStatusSchema.parse(BROKEN_STATUS)).toEqual(BROKEN_STATUS);
  });

  it("rejects a lesson without an id", () => {
    const result = comebackStatusSchema.safeParse({
      ...BROKEN_STATUS,
      resumeLesson: { ...LESSON, lessonId: "" },
    });
    expect(result.success).toBe(false);
  });
});

describe("shouldShowComeback", () => {
  it("shows only when the Hari Beruntun is broken", () => {
    expect(shouldShowComeback(BROKEN_STATUS)).toBe(true);
    expect(
      shouldShowComeback({ ...BROKEN_STATUS, isStreakBroken: false }),
    ).toBe(false);
    expect(shouldShowComeback(null)).toBe(false);
  });
});

describe("toComebackGreeting", () => {
  it("keeps the lesson and marks simulations", () => {
    expect(toComebackGreeting(BROKEN_STATUS, true)).toEqual({
      resumeLesson: LESSON,
      isSimulation: true,
    });
  });
});

describe("buildComebackLessonHref", () => {
  it("points at the lesson page", () => {
    expect(buildComebackLessonHref(LESSON)).toBe(
      "/belajar/jv-unit-1/jv-unit-1-lesson-2",
    );
  });
});

describe("simulation", () => {
  it("only reacts to the exact query value", () => {
    expect(isComebackSimulation("beruntun-putus")).toBe(true);
    expect(isComebackSimulation("lain")).toBe(false);
    expect(isComebackSimulation(undefined)).toBe(false);
  });

  it("resumes at the first unfinished lesson", () => {
    const status = buildSimulatedComeback([buildUnit([true, true, false])]);
    expect(status?.resumeLesson.lessonId).toBe("jv-unit-1-lesson-3");
    expect(status?.isStreakBroken).toBe(true);
  });

  it("falls back to the last lesson when everything is finished", () => {
    const status = buildSimulatedComeback([buildUnit([true, true])]);
    expect(status?.resumeLesson.lessonId).toBe("jv-unit-1-lesson-2");
  });

  it("returns null when there is no material", () => {
    expect(buildSimulatedComeback([])).toBeNull();
  });
});

describe("dialogue steps", () => {
  it("walks the four lines in order and stops at the last", () => {
    expect(getNextComebackStep("look-up")).toBe("close-book");
    expect(getNextComebackStep("close-book")).toBe("invite");
    expect(getNextComebackStep("invite")).toBe("accompany");
    expect(getNextComebackStep("accompany")).toBeNull();
  });

  it("numbers steps from one", () => {
    expect(getComebackStepNumber("look-up")).toBe(1);
    expect(getComebackStepNumber("accompany")).toBe(COMEBACK_STEPS.length);
  });
});
