import { describe, expect, it } from "vitest";
import {
  buildDrawSequence,
  resolveCardChoice,
  tallyCardVotes,
} from "@/lib/game/roleplay-card-choice";

describe("resolveCardChoice", () => {
  it("keeps a card both players chose without a draw", () => {
    expect(resolveCardChoice("warung", "warung", () => 0.9)).toEqual({
      cardId: "warung",
      wasDrawn: false,
    });
  });

  it("draws between the two cards when the choices differ", () => {
    expect(resolveCardChoice("warung", "pasar", () => 0.1)).toEqual({
      cardId: "warung",
      wasDrawn: true,
    });
    expect(resolveCardChoice("warung", "pasar", () => 0.7)).toEqual({
      cardId: "pasar",
      wasDrawn: true,
    });
  });
});

describe("tallyCardVotes", () => {
  it("waits until both players have voted", () => {
    expect(tallyCardVotes(["warung"], () => 0.1)).toBeNull();
    expect(tallyCardVotes(["warung", null], () => 0.1)).toBeNull();
  });

  it("settles the card once both votes are in", () => {
    expect(tallyCardVotes(["warung", "pasar"], () => 0.7)).toEqual({
      cardId: "pasar",
      wasDrawn: true,
    });
  });
});

describe("buildDrawSequence", () => {
  it("lands straight on the card when both players picked it", () => {
    expect(buildDrawSequence("warung", "warung", "warung")).toEqual(["warung"]);
  });

  it("alternates between both picks and ends on the chosen card", () => {
    const sequence = buildDrawSequence("warung", "pasar", "pasar");
    expect(sequence.at(-1)).toBe("pasar");
    expect(new Set(sequence)).toEqual(new Set(["warung", "pasar"]));
    sequence.slice(1).forEach((cardId, index) => {
      expect(cardId).not.toBe(sequence[index]);
    });
  });
});
