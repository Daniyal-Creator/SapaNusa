import { describe, expect, it } from "vitest";
import {
  getNextRunFrame,
  getRunFrameSrc,
  getRunnerFacing,
  RUN_FRAME_COUNT,
} from "@/lib/journey-runner";

describe("Nusa berlari di scrollbar kanvas", () => {
  it("memutar gambar lari dan kembali ke gambar pertama", () => {
    expect(getNextRunFrame(0)).toBe(1);
    expect(getNextRunFrame(RUN_FRAME_COUNT - 1)).toBe(0);
  });

  it("menghadap arah geseran kanvas", () => {
    expect(getRunnerFacing(24, "left")).toBe("right");
    expect(getRunnerFacing(-24, "right")).toBe("left");
  });

  it("mengabaikan getaran kecil trackpad", () => {
    expect(getRunnerFacing(1, "left")).toBe("left");
    expect(getRunnerFacing(-1, "right")).toBe("right");
  });

  it("menyusun alamat gambar lari per busana", () => {
    expect(getRunFrameSrc("jv", 0)).toBe("/nusa/jv/run-01.webp");
    expect(getRunFrameSrc("su", RUN_FRAME_COUNT - 1)).toBe(
      "/nusa/su/run-08.webp",
    );
  });
});
