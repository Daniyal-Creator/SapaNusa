import { describe, expect, it } from "vitest";
import {
  getEyeOpenness,
  getTalkDurationMs,
  getTalkingMouth,
} from "@/lib/nusa-face";

describe("getEyeOpenness", () => {
  it("terbuka di antara kedipan", () => {
    expect(getEyeOpenness(1000)).toBe(1);
  });

  it("terpejam di tengah kedipan", () => {
    expect(getEyeOpenness(85)).toBeCloseTo(0);
  });
});

describe("getTalkDurationMs", () => {
  it("lebih lama untuk kalimat yang lebih panjang, dalam batas wajar", () => {
    expect(getTalkDurationMs("Halo!")).toBe(700);
    expect(getTalkDurationMs("x".repeat(30))).toBe(1350);
    expect(getTalkDurationMs("x".repeat(500))).toBe(2600);
  });
});

describe("getTalkingMouth", () => {
  it("berganti bentuk mulut per suku kata selama berbicara", () => {
    expect(getTalkingMouth("grin", 0, 1000)).toBe("talk");
    expect(getTalkingMouth("grin", 140, 1000)).toBe("grin");
    expect(getTalkingMouth("grin", 270, 1000)).toBe("o");
  });

  it("kembali ke mulut ekspresi setelah kalimatnya selesai", () => {
    expect(getTalkingMouth("smile", 1500, 1000)).toBe("smile");
  });
});
