import { describe, expect, it } from "vitest";
import { REGIONAL_LANGUAGES } from "@/lib/map/regional-languages";
import {
  classifyTargetPick,
  findLearnableLanguage,
  findOriginLanguage,
  pickLanguage,
  toTargetPick,
} from "@/lib/target-pick";

function findLanguage(code: string) {
  const language = REGIONAL_LANGUAGES.find(
    (candidate) => candidate.code === code,
  );
  if (!language) throw new Error(`Bahasa ${code} tidak ada di peta.`);
  return language;
}

describe("findLearnableLanguage", () => {
  it("returns full-mode languages only", () => {
    expect(findLearnableLanguage(pickLanguage(findLanguage("su")))?.code).toBe(
      "su",
    );
    expect(findLearnableLanguage(pickLanguage(findLanguage("btk")))).toBeNull();
  });

  it("treats provinces without language data as coming soon", () => {
    expect(
      findLearnableLanguage({
        kind: "province",
        provinceName: "Papua Tengah",
        provinceId: null,
      }),
    ).toBeNull();
    expect(findLearnableLanguage(null)).toBeNull();
  });
});

describe("pickLanguage", () => {
  it("zooms to the tapped province, or the language's first province", () => {
    const jawa = findLanguage("jv");
    expect(pickLanguage(jawa, "jawa-timur").provinceId).toBe("jawa-timur");
    expect(pickLanguage(jawa).provinceId).toBe("jawa-tengah");
  });
});

describe("findOriginLanguage", () => {
  it("prefers the home language of the regency", () => {
    expect(findOriginLanguage("Jawa Barat", "Kota Bandung")?.code).toBe("su");
    expect(findOriginLanguage("Jawa Barat", "Kota Cirebon")?.code).toBe("jv");
  });

  it("falls back to the language shown for the province on the map", () => {
    expect(findOriginLanguage("Papua", "")?.code).toBe("pap");
    expect(findOriginLanguage("Riau", "")?.code).toBe("msy");
  });

  it("returns null for provinces that are not on the map", () => {
    expect(findOriginLanguage("Papua Tengah", "")).toBeNull();
    expect(findOriginLanguage("Atlantis", "")).toBeNull();
  });
});

describe("classifyTargetPick", () => {
  it("lets a Materi Lengkap language the learner does not study yet be added", () => {
    expect(classifyTargetPick(pickLanguage(findLanguage("su")), ["jv"])).toBe(
      "addable",
    );
  });

  it("marks a Bahasa Target the learner already studies", () => {
    expect(classifyTargetPick(pickLanguage(findLanguage("jv")), ["jv"])).toBe(
      "alreadyLearning",
    );
  });

  it("treats languages without material and provinces without data as Segera Hadir", () => {
    expect(classifyTargetPick(pickLanguage(findLanguage("btk")), ["jv"])).toBe(
      "comingSoon",
    );
    expect(
      classifyTargetPick(
        { kind: "province", provinceName: "Papua Tengah", provinceId: null },
        ["jv"],
      ),
    ).toBe("comingSoon");
  });
});

describe("toTargetPick", () => {
  it("keeps the tapped province of a language on the map", () => {
    const sunda = findLanguage("su");
    expect(
      toTargetPick({ kind: "language", language: sunda, provinceId: "banten" }),
    ).toEqual({ kind: "language", language: sunda, provinceId: "banten" });
  });

  it("turns a province without language data into a province pick", () => {
    expect(
      toTargetPick({ kind: "soon", provinceName: "Papua Tengah" }),
    ).toEqual({
      kind: "province",
      provinceName: "Papua Tengah",
      provinceId: null,
    });
  });
});
