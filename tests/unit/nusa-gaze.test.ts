import { describe, expect, it } from "vitest";
import { getGazeToward } from "@/lib/nusa-gaze";

const VIEWPORT = { width: 1000, height: 800 };
const NUSA = { left: 100, top: 100, width: 200, height: 400 };

describe("getGazeToward", () => {
  it("menatap lurus ke field yang sejajar matanya", () => {
    const field = { left: 150, top: 200, width: 100, height: 40 };
    const gaze = getGazeToward(NUSA, field, VIEWPORT);
    expect(gaze.x).toBeCloseTo(0);
    expect(gaze.y).toBeCloseTo(0);
  });

  it("melirik ke kanan bawah ke arah form", () => {
    const field = { left: 550, top: 380, width: 100, height: 40 };
    const gaze = getGazeToward(NUSA, field, VIEWPORT);
    expect(gaze.x).toBeCloseTo(0.8);
    expect(gaze.y).toBeCloseTo(0.45);
  });

  it("tidak melirik melewati ujung mata", () => {
    const field = { left: 2000, top: -900, width: 10, height: 10 };
    expect(getGazeToward(NUSA, field, VIEWPORT)).toEqual({ x: 1, y: -1 });
  });
});
