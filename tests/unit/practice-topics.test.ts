import { describe, expect, it } from "vitest";
import type { Unit } from "@/lib/db/learning";
import { listPracticeTopics } from "@/lib/tutor/practice-topics";

function unit(title: string, completedLessons: boolean[]): Unit {
  return {
    id: title,
    languageCode: "jv",
    order: 1,
    title,
    lessons: completedLessons.map((isCompleted, index) => ({
      id: `${title}-${index}`,
      order: index + 1,
      title: "",
      description: "",
      xpReward: 20,
      isCompleted,
    })),
  };
}

describe("listPracticeTopics", () => {
  it("offers completed Units and the Unit being learned now", () => {
    expect(
      listPracticeTopics([
        unit("Salam", [true, true]),
        unit("Keluarga", [true, false]),
        unit("Makanan", [false, false]),
      ]),
    ).toEqual(["Salam", "Keluarga"]);
  });

  it("offers the first Unit to a learner who has not finished any lesson", () => {
    expect(
      listPracticeTopics([unit("Salam", [false]), unit("Keluarga", [false])]),
    ).toEqual(["Salam"]);
  });

  it("offers every Unit once all are completed", () => {
    expect(
      listPracticeTopics([unit("Salam", [true]), unit("Keluarga", [true])]),
    ).toEqual(["Salam", "Keluarga"]);
  });
});
