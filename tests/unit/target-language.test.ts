import { describe, expect, it } from "vitest";
import type { Learner } from "@/lib/db/learning";
import { getActiveTargetLanguage } from "@/lib/target-language";

const LEARNER: Learner = {
  id: "learner-1",
  nickname: "Arya",
  province: "Jawa Timur",
  streakDays: 0,
  targetLanguages: [
    { code: "su", xp: 440 },
    { code: "jv", xp: 562 },
  ],
};

describe("getActiveTargetLanguage", () => {
  it("uses the requested language when the learner studies it", () => {
    expect(getActiveTargetLanguage(LEARNER, "jv").code).toBe("jv");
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
