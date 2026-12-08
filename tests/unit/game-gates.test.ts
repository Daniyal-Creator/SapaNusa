import { describe, expect, it } from "vitest";
import type { Unit } from "@/lib/db/learning";
import { countCompletedUnits, isGameUnlocked } from "@/lib/game/game-gates";

function buildUnit(order: number, completedFlags: boolean[]): Unit {
  return {
    id: `su-unit-${order}`,
    languageCode: "su",
    order,
    title: `Unit ${order}`,
    lessons: completedFlags.map((isCompleted, index) => ({
      id: `su-unit-${order}-lesson-${index + 1}`,
      order: index + 1,
      title: `Pelajaran ${index + 1}`,
      description: "",
      xpReward: 20,
      isCompleted,
    })),
  };
}

describe("isGameUnlocked", () => {
  it("opens Adu Kosakata after one completed unit", () => {
    expect(isGameUnlocked("duel", 0)).toBe(false);
    expect(isGameUnlocked("duel", 1)).toBe(true);
  });

  it("opens Ruang Peran after two completed units", () => {
    expect(isGameUnlocked("roleplay", 1)).toBe(false);
    expect(isGameUnlocked("roleplay", 2)).toBe(true);
  });
});

describe("countCompletedUnits", () => {
  it("counts only units whose lessons are all done", () => {
    const units = [
      buildUnit(1, [true, true, true]),
      buildUnit(2, [true, false, true]),
      buildUnit(3, [true, true]),
    ];
    expect(countCompletedUnits(units)).toBe(2);
  });
});
