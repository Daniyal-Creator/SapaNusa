import { describe, expect, it } from "vitest";
import { DEMO_LEARNER } from "@/lib/db/fixtures";
import { getActiveTargetLanguage } from "@/lib/target-language";

describe("getActiveTargetLanguage", () => {
  it("uses the requested language when the learner studies it", () => {
    expect(getActiveTargetLanguage(DEMO_LEARNER, "jv").code).toBe("jv");
  });

  it.each([[undefined], ["ban"], [["jv", "su"]]])(
    "falls back to the first language for %j",
    (requestedCode) => {
      expect(getActiveTargetLanguage(DEMO_LEARNER, requestedCode).code).toBe(
        DEMO_LEARNER.targetLanguages[0].code,
      );
    },
  );
});
