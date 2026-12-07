import { describe, expect, it } from "vitest";
import {
  applyCorrectionRules,
  type CorrectionRule,
} from "@/lib/tutor/correction";

const RULES: CorrectionRule[] = [
  {
    word: "mangan",
    correction: "nedha",
    explanation: "krama untuk diri sendiri",
    type: "politeness",
  },
  {
    word: "sega",
    correction: "sekul",
    explanation: "nasi dalam krama",
    type: "politeness",
  },
];

describe("applyCorrectionRules", () => {
  it("lists each mistake once and builds the corrected sentence", () => {
    expect(
      applyCorrectionRules("Sampun, kula sampun mangan sega goreng.", RULES),
    ).toEqual({
      learnerSentence: "Sampun, kula sampun mangan sega goreng.",
      mistakes: RULES,
      correctedSentence: "Sampun, kula sampun nedha sekul goreng.",
    });
  });

  it("matches whole words regardless of case", () => {
    const result = applyCorrectionRules("Mangan segane", RULES);
    expect(result.mistakes).toEqual([RULES[0]]);
    expect(result.correctedSentence).toBe("Nedha segane");
  });

  it("counts a repeated word as one mistake", () => {
    expect(applyCorrectionRules("mangan mangan", RULES).mistakes).toHaveLength(
      1,
    );
  });

  it("returns no mistakes for a correct sentence", () => {
    expect(applyCorrectionRules("Kula sampun nedha.", RULES).mistakes).toEqual(
      [],
    );
  });
});
