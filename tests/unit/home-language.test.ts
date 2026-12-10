import { describe, expect, it } from "vitest";
import {
  applyHomeLanguage,
  findHomeLanguage,
} from "@/lib/regions/home-language";

describe("findHomeLanguage", () => {
  it("uses the main language of the province", () => {
    expect(findHomeLanguage("Jawa Barat", "Kota Bandung")).toBe("su");
    expect(findHomeLanguage("Jawa Timur", "Kota Malang")).toBe("jv");
  });

  it("prefers the language of the regency when it differs", () => {
    expect(findHomeLanguage("Jawa Timur", "Kabupaten Sumenep")).toBe("mad");
    expect(findHomeLanguage("Jawa Barat", "Kota Cirebon")).toBe("jv");
  });

  it("guesses nothing for provinces without one main language", () => {
    expect(findHomeLanguage("Papua", "Kota Jayapura")).toBeNull();
  });
});

describe("applyHomeLanguage", () => {
  it("checks the home language as fluent", () => {
    expect(applyHomeLanguage([], null, "su")).toEqual([
      { code: "su", fluency: "fluent" },
    ]);
  });

  it("keeps the fluency the learner already picked", () => {
    const languages = [{ code: "su" as const, fluency: "beginner" as const }];
    expect(applyHomeLanguage(languages, null, "su")).toEqual(languages);
  });

  it("swaps the old home language when the origin changes", () => {
    const languages = [
      { code: "su" as const, fluency: "fluent" as const },
      { code: "bug" as const, fluency: "beginner" as const },
    ];
    expect(applyHomeLanguage(languages, "su", "jv")).toEqual([
      { code: "jv", fluency: "fluent" },
      { code: "bug", fluency: "beginner" },
    ]);
  });
});
