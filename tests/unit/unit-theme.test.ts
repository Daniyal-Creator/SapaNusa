import { describe, expect, it } from "vitest";
import { getBackdropTone, getUnitTheme, UNIT_THEMES } from "@/lib/unit-theme";

describe("getUnitTheme", () => {
  it.each([
    ["Salam dan Perkenalan", "greeting"],
    ["Keluarga", "family"],
    ["Makanan", "food"],
    ["Makanan dan Minuman", "food"],
  ] as const)("memetakan %s ke tema %s", (title, theme) => {
    expect(getUnitTheme(title)).toBe(theme);
  });

  it("memakai motif batik untuk judul yang belum dikenal", () => {
    expect(getUnitTheme("Angka")).toBe("pattern");
  });
});

describe("getBackdropTone", () => {
  it("memberi setiap tema nuansa latar dari token warna SapaNusa", () => {
    for (const theme of UNIT_THEMES) {
      const tone = getBackdropTone(theme);
      for (const color of Object.values(tone)) {
        expect(color).toMatch(/^var\(--color-[a-z-]+\)$/);
      }
    }
  });

  it("membedakan nuansa cakrawala antartema", () => {
    const horizons = new Set(
      UNIT_THEMES.map((theme) => getBackdropTone(theme).horizon),
    );
    expect(horizons.size).toBe(UNIT_THEMES.length);
  });
});
