import { describe, expect, it } from "vitest";
import { getHealthLevel } from "@/lib/game/health";

describe("getHealthLevel", () => {
  it.each([
    [100, "high"],
    [61, "high"],
    [60, "medium"],
    [31, "medium"],
    [30, "low"],
    [0, "low"],
  ])("classifies health %i as %s", (health, level) => {
    expect(getHealthLevel(health)).toBe(level);
  });
});
