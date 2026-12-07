import { describe, expect, it } from "vitest";
import { containsPhrase, getCompletedGoals } from "@/lib/game/roleplay-goals";

const GOALS = [
  { description: "Menyapa", keyPhrase: "punten" },
  { description: "Meminta izin", keyPhrase: "bade meser" },
  { description: "Berterima kasih", keyPhrase: "hatur nuhun" },
];

describe("containsPhrase", () => {
  it("ignores case, accents, and punctuation", () => {
    expect(containsPhrase("Abdi badé meser, Bu!", "bade meser")).toBe(true);
  });

  it("needs the words in order and whole", () => {
    expect(containsPhrase("meser bade", "bade meser")).toBe(false);
    expect(containsPhrase("puntena", "punten")).toBe(false);
  });
});

describe("getCompletedGoals", () => {
  it("checks each goal whose key phrase was said", () => {
    expect(
      getCompletedGoals(GOALS, ["Punten, Bu.", "Hatur nuhun pisan!"]),
    ).toEqual([true, false, true]);
  });

  it("starts with nothing checked", () => {
    expect(getCompletedGoals(GOALS, [])).toEqual([false, false, false]);
  });
});
