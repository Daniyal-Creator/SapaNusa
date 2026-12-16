import { describe, expect, it } from "vitest";
import {
  findDemoIsland,
  groupDemoLanguages,
  pickRandomLanguage,
} from "@/lib/game/demo-language-groups";
import { REGIONAL_LANGUAGES } from "@/lib/map/regional-languages";

describe("groupDemoLanguages", () => {
  it("menaruh setiap bahasa di peta ke tepat satu pulau", () => {
    REGIONAL_LANGUAGES.forEach(({ code }) => {
      expect(findDemoIsland(code)).not.toBeNull();
    });
    const groupedCount = groupDemoLanguages(REGIONAL_LANGUAGES).flatMap(
      (group) => group.languages,
    ).length;
    expect(groupedCount).toBe(REGIONAL_LANGUAGES.length);
  });

  it("mengurutkan pulau dari barat ke timur", () => {
    const islands = groupDemoLanguages(REGIONAL_LANGUAGES).map(
      (group) => group.island,
    );
    expect(islands[0]).toBe("sumatera");
    expect(islands.at(-1)).toBe("maluku-papua");
  });
});

describe("pickRandomLanguage", () => {
  it("tidak memilih bahasa yang sedang dipilih", () => {
    const [first, second] = REGIONAL_LANGUAGES;
    expect(pickRandomLanguage([first, second], first.code, () => 0)).toBe(
      second,
    );
  });

  it("tetap memilih bila hanya ada satu bahasa", () => {
    const [only] = REGIONAL_LANGUAGES;
    expect(pickRandomLanguage([only], only.code, () => 0.5)).toBe(only);
  });
});
