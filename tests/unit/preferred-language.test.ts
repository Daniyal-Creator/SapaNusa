import { describe, expect, it } from "vitest";
import { withPreferredLanguage } from "@/lib/language-query";
import {
  findPreferredFullLanguage,
  findPreferredLanguage,
} from "@/lib/preferred-language";

describe("findPreferredLanguage", () => {
  it("finds a language from the landing map", () => {
    expect(findPreferredLanguage("bjn")?.name).toBe("Banjar");
  });

  it("ignores codes that are not on the map", () => {
    expect(findPreferredLanguage("xx")).toBeNull();
    expect(findPreferredLanguage(["jv", "su"])).toBeNull();
    expect(findPreferredLanguage(undefined)).toBeNull();
  });
});

describe("findPreferredFullLanguage", () => {
  it("accepts full-mode languages only", () => {
    expect(findPreferredFullLanguage("su")?.code).toBe("su");
    expect(findPreferredFullLanguage("bjn")).toBeNull();
  });
});

describe("withPreferredLanguage", () => {
  it("adds the language to the path", () => {
    expect(withPreferredLanguage("/daftar", "jv")).toBe("/daftar?bahasa=jv");
  });

  it("keeps the path as is without a language", () => {
    expect(withPreferredLanguage("/onboarding", null)).toBe("/onboarding");
  });
});
