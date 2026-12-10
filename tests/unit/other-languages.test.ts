import { describe, expect, it } from "vitest";
import { addOtherLanguage } from "@/lib/other-languages";
import { MAX_OTHER_LANGUAGES } from "@/lib/validators/onboarding";

describe("addOtherLanguage", () => {
  it("adds a tidied language name", () => {
    expect(addOtherLanguage([], "  Sasak   Lombok ", "beginner")).toEqual([
      { name: "Sasak Lombok", fluency: "beginner" },
    ]);
  });

  it("ignores empty names and duplicates", () => {
    const languages = [{ name: "Sasak", fluency: "beginner" as const }];
    expect(addOtherLanguage(languages, "   ", "fluent")).toBe(languages);
    expect(addOtherLanguage(languages, "sasak", "fluent")).toBe(languages);
  });

  it("ignores languages that already have their own button", () => {
    expect(addOtherLanguage([], "Sunda", "fluent")).toEqual([]);
  });

  it("stops at the limit", () => {
    const full = Array.from({ length: MAX_OTHER_LANGUAGES }, (_, index) => ({
      name: `Bahasa ${index}`,
      fluency: "beginner" as const,
    }));
    expect(addOtherLanguage(full, "Sasak", "beginner")).toBe(full);
  });
});
