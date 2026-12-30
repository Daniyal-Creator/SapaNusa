import { describe, expect, it } from "vitest";
import {
  nextBalunganIndex,
  SLENDRO_SCALE_HZ,
} from "@/lib/sound/background-music";

function sequence(...values: number[]) {
  let index = 0;
  return () => values[index++];
}

const MID_GONGAN_BEAT = 3;

describe("SLENDRO_SCALE_HZ", () => {
  it("menyusun dua oktaf laras slendro dengan lima nada per oktaf", () => {
    expect(SLENDRO_SCALE_HZ).toHaveLength(10);
    expect(SLENDRO_SCALE_HZ[5]).toBeCloseTo(SLENDRO_SCALE_HZ[0] * 2);
  });
});

describe("nextBalunganIndex", () => {
  it("selalu kembali ke nada seleh saat gong dipukul", () => {
    expect(nextBalunganIndex(1, 0, sequence(0.9, 0.9))).toBe(5);
  });

  it("kadang diam satu ketukan", () => {
    expect(nextBalunganIndex(4, MID_GONGAN_BEAT, sequence(0.1))).toBeNull();
  });

  it("melangkah ke nada tetangga tanpa keluar dari laras", () => {
    expect(nextBalunganIndex(0, MID_GONGAN_BEAT, sequence(0.9, 0))).toBe(0);
    expect(
      nextBalunganIndex(
        SLENDRO_SCALE_HZ.length - 1,
        MID_GONGAN_BEAT,
        sequence(0.9, 0.99),
      ),
    ).toBe(SLENDRO_SCALE_HZ.length - 1);
  });
});
