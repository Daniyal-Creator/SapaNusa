import { describe, expect, it } from "vitest";
import { createConfettiPieces } from "@/lib/confetti";

describe("createConfettiPieces", () => {
  it("membuat kepingan sebanyak yang diminta dengan warna yang tersedia", () => {
    const pieces = createConfettiPieces(10, 3, () => 0.999);
    expect(pieces).toHaveLength(10);
    expect(pieces.every(({ colorIndex }) => colorIndex === 2)).toBe(true);
  });

  it("menjaga kepingan tetap di dalam lebar layar", () => {
    const [leftMost] = createConfettiPieces(1, 1, () => 0);
    const [rightMost] = createConfettiPieces(1, 1, () => 0.999);
    expect(leftMost.startPercent).toBeGreaterThan(0);
    expect(rightMost.startPercent).toBeLessThan(100);
  });
});
