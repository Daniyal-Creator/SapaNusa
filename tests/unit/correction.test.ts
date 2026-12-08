import { describe, expect, it } from "vitest";
import { alignCorrections } from "@/lib/tutor/correction";

describe("alignCorrections", () => {
  const MISTAKE = {
    word: "aku",
    correction: "kula",
    explanation: "Kata “saya” dalam krama.",
    type: "politeness" as const,
  };

  it("keeps the learner's own words and pairs corrections by position", () => {
    expect(
      alignCorrections(
        ["Aku arep takon.", "Matur nuwun."],
        [
          {
            learnerSentence: "aku arep takon",
            mistakes: [MISTAKE],
            correctedSentence: "Kula badhe nyuwun pirsa.",
          },
          {
            learnerSentence: "Matur nuwun",
            mistakes: [],
            correctedSentence: "Matur nuwun.",
          },
        ],
      ),
    ).toEqual([
      {
        learnerSentence: "Aku arep takon.",
        mistakes: [MISTAKE],
        correctedSentence: "Kula badhe nyuwun pirsa.",
      },
      {
        learnerSentence: "Matur nuwun.",
        mistakes: [],
        correctedSentence: "Matur nuwun.",
      },
    ]);
  });

  it("treats sentences the model skipped as correct", () => {
    expect(alignCorrections(["Sugeng enjing."], [])).toEqual([
      {
        learnerSentence: "Sugeng enjing.",
        mistakes: [],
        correctedSentence: "Sugeng enjing.",
      },
    ]);
  });
});
