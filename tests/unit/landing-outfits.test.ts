import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  LANDING_SECTION_OUTFITS,
  listOutfitCollection,
} from "@/lib/landing-outfits";
import {
  COSTUME_OUTFITS,
  DEFAULT_OUTFIT,
  getOutfitForLanguage,
  getOutfitStillSrc,
  REGIONAL_ARTICULATED_OUTFITS,
} from "@/lib/nusa-outfit";
import { REGIONAL_LANGUAGES } from "@/lib/map/regional-languages";

describe("LANDING_SECTION_OUTFITS", () => {
  const sectionOutfits = Object.values(LANDING_SECTION_OUTFITS);

  it("memberi tiap bagian busana yang berbeda", () => {
    expect(new Set(sectionOutfits).size).toBe(sectionOutfits.length);
  });
});

describe("getOutfitStillSrc", () => {
  it("punya gambar diam untuk setiap busana", () => {
    for (const outfit of [
      DEFAULT_OUTFIT,
      ...COSTUME_OUTFITS,
      ...REGIONAL_ARTICULATED_OUTFITS,
    ]) {
      expect(existsSync(`public${getOutfitStillSrc(outfit)}`), outfit).toBe(
        true,
      );
    }
  });
});

describe("getOutfitForLanguage", () => {
  it("memakaikan busana daerah sesuai bahasa di peta", () => {
    expect(getOutfitForLanguage("ban")).toBe("bali");
    expect(getOutfitForLanguage("pap")).toBe("papua");
  });

  it("punya busana untuk setiap bahasa peta selain Jawa", () => {
    const languagesWithoutOutfit = REGIONAL_LANGUAGES.filter(
      ({ code }) => getOutfitForLanguage(code) === null,
    ).map(({ code }) => code);
    expect(languagesWithoutOutfit).toEqual(["jv"]);
  });
});

describe("listOutfitCollection", () => {
  it("memberi baju adat untuk setiap bahasa di peta, termasuk Jawa", () => {
    const collection = listOutfitCollection();
    expect(collection).toHaveLength(REGIONAL_LANGUAGES.length);
    expect(collection.find((item) => item.code === "jv")?.outfit).toBe("jawa");
    expect(collection.find((item) => item.code === "su")?.outfit).toBe("sunda");
  });

  it("menandai Materi Lengkap dan Kosakata Saja", () => {
    const modes = new Set(listOutfitCollection().map((item) => item.mode));
    expect(modes).toEqual(new Set(["full", "vocab"]));
  });
});
