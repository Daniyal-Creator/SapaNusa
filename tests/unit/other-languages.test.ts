import { describe, expect, it } from "vitest";
import { addOtherLanguage } from "@/lib/other-languages";
import { MAX_OTHER_LANGUAGES } from "@/lib/validators/onboarding";

describe("addOtherLanguage", () => {
  it("adds a known regional language with its standard spelling", () => {
    expect(addOtherLanguage([], "  bahasa   gayo ", "beginner")).toEqual({
      ok: true,
      languages: [{ name: "Gayo", fluency: "beginner" }],
    });
    expect(addOtherLanguage([], "dayak  ngaju", "fluent")).toEqual({
      ok: true,
      languages: [{ name: "Dayak Ngaju", fluency: "fluent" }],
    });
  });

  it("rejects names that are not a regional language", () => {
    expect(addOtherLanguage([], "Elvish", "beginner")).toEqual({
      ok: false,
      reason: "unknown",
    });
    expect(addOtherLanguage([], "asdfgh", "beginner")).toEqual({
      ok: false,
      reason: "unknown",
    });
  });

  it("rejects empty names and duplicates", () => {
    const languages = [{ name: "Gayo", fluency: "beginner" as const }];
    expect(addOtherLanguage(languages, "   ", "fluent")).toEqual({
      ok: false,
      reason: "empty",
    });
    expect(addOtherLanguage(languages, "gayo", "fluent")).toEqual({
      ok: false,
      reason: "duplicate",
    });
  });

  it("rejects languages that already have their own button", () => {
    expect(addOtherLanguage([], "Sunda", "fluent")).toEqual({
      ok: false,
      reason: "duplicate",
    });
  });

  it("stops at the limit", () => {
    const full = Array.from({ length: MAX_OTHER_LANGUAGES }, (_, index) => ({
      name: `Bahasa ${index}`,
      fluency: "beginner" as const,
    }));
    expect(addOtherLanguage(full, "Gayo", "beginner")).toEqual({
      ok: false,
      reason: "full",
    });
  });
});
