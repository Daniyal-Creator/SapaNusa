import { describe, expect, it } from "vitest";
import { getUnits } from "@/lib/db/learning";
import { countCompletedUnits, isGameUnlocked } from "@/lib/game/game-gates";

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
  it("counts only units whose lessons are all done, per language", async () => {
    expect(countCompletedUnits(await getUnits("su"))).toBe(1);
    expect(countCompletedUnits(await getUnits("jv"))).toBe(2);
  });
});
