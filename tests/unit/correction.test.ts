import { describe, expect, it } from "vitest";
import { alignCorrections, hasCorrectedVersion } from "@/lib/tutor/correction";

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

describe("hasCorrectedVersion", () => {
  const MISTAKE = {
    word: "tawa",
    correction: "lan",
    explanation: "Tawa artinya ketawa.",
    type: "vocabulary",
  } as const;
  const LEARNER = "Lagi pingin bakso tawa soto.";

  it("shows a corrected version that differs from what the learner said", () => {
    expect(
      hasCorrectedVersion({
        learnerSentence: LEARNER,
        mistakes: [MISTAKE],
        correctedSentence: "Lagi pingin bakso lan soto.",
      }),
    ).toBe(true);
  });

  it("hides a 'corrected' version that only repeats the learner's sentence", () => {
    expect(
      hasCorrectedVersion({
        learnerSentence: LEARNER,
        mistakes: [MISTAKE],
        correctedSentence: "lagi pingin bakso tawa soto",
      }),
    ).toBe(false);
  });
});
