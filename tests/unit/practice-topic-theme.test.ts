import { describe, expect, it } from "vitest";
import {
  getPracticeTopicImage,
  getPracticeTopicTone,
} from "@/lib/tutor/practice-topic-theme";
import { UNIT_THEMES } from "@/lib/unit-theme";

describe("getPracticeTopicTone", () => {
  it("memberi topik bebas warna siluet yang tidak dipakai tema unit", () => {
    const unitInks = UNIT_THEMES.map(
      (theme) => getPracticeTopicTone(theme).ink,
    );
    expect(unitInks).not.toContain(getPracticeTopicTone("free").ink);
  });

  it("hanya memakai token warna SapaNusa", () => {
    for (const theme of [...UNIT_THEMES, "free"] as const) {
      for (const color of Object.values(getPracticeTopicTone(theme))) {
        expect(color).toMatch(/^var\(--color-[a-z-]+\)$/);
      }
    }
  });
});

describe("getPracticeTopicImage", () => {
  it("memberi setiap tema gambar .webp sendiri", () => {
    const themes = [...UNIT_THEMES, "free"] as const;
    const images = themes.map(getPracticeTopicImage);
    expect(new Set(images).size).toBe(themes.length);
    for (const image of images) expect(image).toMatch(/\.webp$/);
  });
});
