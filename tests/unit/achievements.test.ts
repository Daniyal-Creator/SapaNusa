import { describe, expect, it } from "vitest";
import { getAchievementCopy } from "@/lib/achievement/achievement-copy";
import {
  getAchievementKey,
  getLanguageAchievements,
  getLessonAchievements,
  getPassedUnitTests,
} from "@/lib/achievement/achievements";
import type { Unit } from "@/lib/db/learning";
import type { LessonReward } from "@/lib/xp";

const UNIT_TEST = { unitOrder: 2, unitTitle: "Salam" };

function passedReward(total: number): LessonReward {
  return {
    isPassed: true,
    xp: { completion: total, perfectBonus: 0, total },
  };
}

describe("getLessonAchievements", () => {
  it("returns nothing when no milestone is reached", () => {
    expect(
      getLessonAchievements({
        currentXp: 0,
        reward: passedReward(20),
        unitTest: null,
      }),
    ).toEqual([]);
  });

  it("celebrates a level up and a new badge together", () => {
    expect(
      getLessonAchievements({
        currentXp: 90,
        reward: passedReward(20),
        unitTest: null,
      }),
    ).toEqual([
      { kind: "level", level: 2 },
      { kind: "badge", tierId: "tunas" },
    ]);
  });

  it("celebrates a unit test only on the first pass", () => {
    expect(
      getLessonAchievements({
        currentXp: 0,
        reward: passedReward(20),
        unitTest: UNIT_TEST,
      }),
    ).toEqual([{ kind: "unitTest", ...UNIT_TEST }]);

    expect(
      getLessonAchievements({
        currentXp: 0,
        reward: passedReward(0),
        unitTest: UNIT_TEST,
      }),
    ).toEqual([]);
  });

  it("does not celebrate a failed unit test", () => {
    expect(
      getLessonAchievements({
        currentXp: 0,
        reward: {
          isPassed: false,
          xp: { completion: 0, perfectBonus: 0, total: 0 },
        },
        unitTest: UNIT_TEST,
      }),
    ).toEqual([]);
  });
});

describe("getLanguageAchievements", () => {
  it("shows the next badge before any badge is earned", () => {
    expect(getLanguageAchievements(40)).toEqual({
      level: { kind: "level", level: 1 },
      badge: null,
      nextBadge: { tierId: "tunas", xpNeeded: 60 },
    });
  });

  it("shows the current badge and no next badge at the highest tier", () => {
    const { badge, nextBadge } = getLanguageAchievements(7000);
    expect(badge).toEqual({ kind: "badge", tierId: "pusaka" });
    expect(nextBadge).toBeNull();
  });
});

describe("getAchievementKey", () => {
  it("builds distinct keys per achievement", () => {
    expect(getAchievementKey({ kind: "level", level: 4 })).toBe("level-4");
    expect(getAchievementKey({ kind: "badge", tierId: "duta" })).toBe(
      "lencana-duta",
    );
    expect(getAchievementKey({ kind: "unitTest", ...UNIT_TEST })).toBe(
      "tes-unit-2",
    );
  });
});

describe("getAchievementCopy", () => {
  it("uses the badge name as the card title", () => {
    expect(
      getAchievementCopy({ kind: "badge", tierId: "duta" }, "Jawa").cardTitle,
    ).toBe("Duta Bahasa");
  });

  it("names the unit on a unit test card", () => {
    expect(
      getAchievementCopy({ kind: "unitTest", ...UNIT_TEST }, "Sunda").cardTitle,
    ).toBe("Salam");
  });
});

function unitWith(order: number, completed: boolean[]): Unit {
  return {
    id: `jv-${order}`,
    languageCode: "jv",
    order,
    title: `Unit ${order}`,
    lessons: completed.map((isCompleted, index) => ({
      id: `jv-${order}-${index + 1}`,
      order: index + 1,
      title: "",
      description: "",
      xpReward: 10,
      isCompleted,
    })),
  };
}

describe("getPassedUnitTests", () => {
  it("lists only units whose last lesson (the Tes Unit) is passed", () => {
    expect(
      getPassedUnitTests([
        unitWith(1, [true, true]),
        unitWith(2, [true, false]),
        unitWith(3, [false, true]),
      ]),
    ).toEqual([
      { unitId: "jv-1", unitOrder: 1, unitTitle: "Unit 1" },
      { unitId: "jv-3", unitOrder: 3, unitTitle: "Unit 3" },
    ]);
  });
});
