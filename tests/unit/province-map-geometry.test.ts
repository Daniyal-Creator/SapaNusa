import { describe, expect, it } from "vitest";
import { ringArea, simplifyLine } from "@/scripts/build-province-map.mjs";

describe("simplifyLine", () => {
  it("drops points that barely leave the straight line", () => {
    expect(
      simplifyLine(
        [
          [0, 0],
          [5, 0.1],
          [10, 0],
        ],
        0.25,
      ),
    ).toEqual([
      [0, 0],
      [10, 0],
    ]);
  });

  it("keeps corners that stick out past the tolerance", () => {
    expect(
      simplifyLine(
        [
          [0, 0],
          [5, 4],
          [10, 0],
        ],
        0.25,
      ),
    ).toEqual([
      [0, 0],
      [5, 4],
      [10, 0],
    ]);
  });
});

describe("ringArea", () => {
  it("measures a square in either winding direction", () => {
    const square: [number, number][] = [
      [0, 0],
      [2, 0],
      [2, 2],
      [0, 2],
    ];
    expect(ringArea(square)).toBe(4);
    expect(ringArea([...square].reverse())).toBe(4);
  });
});
