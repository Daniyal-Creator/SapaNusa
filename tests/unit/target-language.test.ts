import { describe, expect, it } from "vitest";
import type { Learner } from "@/lib/db/learning";
import {
  canAddTargetLanguage,
  getActiveTargetLanguage,
} from "@/lib/target-language";

const LEARNER: Learner = {
  id: "learner-1",
  nickname: "Arya",
  province: "Jawa Timur",
  streakDays: 0,
  targetLanguages: [
    { code: "su", xp: 440 },
    { code: "jv", xp: 562 },
  ],
  savedActiveLanguageCode: null,
};

describe("getActiveTargetLanguage", () => {
  it("uses the requested language when the learner studies it", () => {
    expect(getActiveTargetLanguage(LEARNER, "jv").code).toBe("jv");
  });

  it("uses the saved Bahasa Aktif when the address names no language", () => {
    const learner = { ...LEARNER, savedActiveLanguageCode: "jv" as const };
    expect(getActiveTargetLanguage(learner, undefined).code).toBe("jv");
  });

  it("prefers the address over the saved Bahasa Aktif", () => {
    const learner = { ...LEARNER, savedActiveLanguageCode: "jv" as const };
    expect(getActiveTargetLanguage(learner, "su").code).toBe("su");
  });

  it("ignores a saved Bahasa Aktif that is no longer a Bahasa Target", () => {
    const learner = {
      ...LEARNER,
      targetLanguages: [{ code: "su" as const, xp: 440 }],
      savedActiveLanguageCode: "jv" as const,
    };
    expect(getActiveTargetLanguage(learner, undefined).code).toBe("su");
  });

  it.each([[undefined], ["ban"], [["jv", "su"]]])(
    "falls back to the first language for %j",
    (requestedCode) => {
      expect(getActiveTargetLanguage(LEARNER, requestedCode).code).toBe(
        LEARNER.targetLanguages[0].code,
      );
    },
  );
});

describe("canAddTargetLanguage", () => {
  it("allows adding while a Materi Lengkap language is still missing", () => {
    expect(canAddTargetLanguage(["jv"])).toBe(true);
  });

  it("refuses once every Materi Lengkap language is a Bahasa Target", () => {
    expect(canAddTargetLanguage(["jv", "su"])).toBe(false);
  });
});
