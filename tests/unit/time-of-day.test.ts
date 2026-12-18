import { describe, expect, it } from "vitest";
import { getTimeOfDay } from "@/lib/game/time-of-day";

describe("getTimeOfDay", () => {
  it.each([
    [0, "night"],
    [4, "night"],
    [5, "dawn"],
    [6, "dawn"],
    [7, "day"],
    [12, "day"],
    [16, "day"],
    [17, "dusk"],
    [18, "night"],
    [23, "night"],
  ] as const)("jam %i termasuk %s", (hour, expected) => {
    expect(getTimeOfDay(hour)).toBe(expected);
  });
});
