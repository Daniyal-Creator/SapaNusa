import { describe, expect, it } from "vitest";
import { buildMatchEnd } from "@/lib/game/duel-match-end";
import { replayDuel } from "@/lib/game/duel-rounds";

const START = 1_000;
const ENTRIES = [
  { word: "imah", indonesianMeaning: "rumah" },
  { word: "cai", indonesianMeaning: "air" },
];

describe("buildMatchEnd", () => {
  it("gives the winner 15 XP, the loser 5 XP, and lists the loser's wrong words", () => {
    const state = replayDuel(
      ["ayu", "bima"],
      [
        { round: 1, startedAt: START, winnerId: "ayu", lockedIds: ["bima"] },
        { round: 2, startedAt: START, winnerId: "ayu", lockedIds: [] },
      ],
      START,
    );

    expect(
      buildMatchEnd(state, ["ayu", "bima"], (round) => ENTRIES[round - 1]),
    ).toEqual({
      results: {
        ayu: { outcome: "win", xp: 15, missedWords: [] },
        bima: { outcome: "lose", xp: 5, missedWords: [ENTRIES[0]] },
      },
    });
  });

  it("leaves the practice bot out of the results", () => {
    const state = replayDuel(["ayu", "bot"], [], START);
    expect(
      Object.keys(buildMatchEnd(state, ["ayu"], () => undefined).results),
    ).toEqual(["ayu"]);
  });
});
