import { describe, expect, it } from "vitest";
import { resolveCardChoice } from "@/lib/game/roleplay-card-choice";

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
