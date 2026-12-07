import { describe, expect, it } from "vitest";
import {
  countMistakes,
  scoreReport,
  splitMistakeParts,
} from "@/lib/game/roleplay-report";
import type { Correction, MistakeType } from "@/lib/tutor/correction";
import { getRoleplayXp } from "@/lib/xp";

function sentence(...types: MistakeType[]): Correction {
  return {
    learnerSentence: "kalimat",
    correctedSentence: "kalimat",
    mistakes: types.map((type, index) => ({
      word: `kata${index}`,
      correction: "benar",
      explanation: "alasan",
      type,
    })),
  };
}

describe("scoreReport", () => {
  it("gives full subscores to a session without mistakes", () => {
    expect(scoreReport([sentence()], 85)).toEqual({
      overall: 95,
      pronunciation: 85,
      vocabulary: 100,
      politeness: 100,
    });
  });

  it("counts grammar under vocabulary and speech level separately", () => {
    const scores = scoreReport(
      [sentence("vocabulary", "politeness"), sentence("grammar")],
      90,
    );
    expect(scores.vocabulary).toBe(76);
    expect(scores.politeness).toBe(88);
    expect(scores.overall).toBe(85);
  });

  it("never drops a subscore below 40", () => {
    const many = Array.from({ length: 10 }, () => "politeness" as const);
    expect(scoreReport([sentence(...many)], 80).politeness).toBe(40);
  });

  it("scores nothing when the player said nothing", () => {
    expect(scoreReport([], 85).overall).toBe(0);
  });
});

describe("countMistakes", () => {
  it("adds up mistakes across sentences", () => {
    expect(
      countMistakes([
        sentence("grammar"),
        sentence(),
        sentence("vocabulary", "politeness"),
      ]),
    ).toBe(3);
  });
});

describe("getRoleplayXp", () => {
  it("gives 25 XP unless the session was forfeited", () => {
    expect(getRoleplayXp("completed")).toBe(25);
    expect(getRoleplayXp("forfeited")).toBe(0);
  });
});

describe("splitMistakeParts", () => {
  it("marks wrong words and keeps punctuation untouched", () => {
    expect(splitMistakeParts("Aku mangan, Pak.", ["aku", "mangan"])).toEqual([
      { text: "Aku", isMistake: true },
      { text: " ", isMistake: false },
      { text: "mangan", isMistake: true },
      { text: ", ", isMistake: false },
      { text: "Pak", isMistake: false },
      { text: ".", isMistake: false },
    ]);
  });
});
