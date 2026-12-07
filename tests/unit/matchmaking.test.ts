import { describe, expect, it } from "vitest";
import {
  EXPANSION_OFFER_MS,
  getLevelRange,
  isLevelMatch,
  shouldOfferExpansion,
} from "@/lib/game/matchmaking";

describe("isLevelMatch", () => {
  it("allows a gap of two levels at first", () => {
    expect(isLevelMatch(4, 6, false)).toBe(true);
    expect(isLevelMatch(4, 2, false)).toBe(true);
    expect(isLevelMatch(4, 7, false)).toBe(false);
  });

  it("allows a gap of five levels once expanded", () => {
    expect(isLevelMatch(4, 9, true)).toBe(true);
    expect(isLevelMatch(4, 10, true)).toBe(false);
  });
});

describe("getLevelRange", () => {
  it("never goes below level 1", () => {
    expect(getLevelRange(2, false)).toEqual({ min: 1, max: 4 });
    expect(getLevelRange(4, true)).toEqual({ min: 1, max: 9 });
  });
});

describe("shouldOfferExpansion", () => {
  const base = { isExpanded: false, hasAnsweredOffer: false };

  it("waits until 30 seconds have passed", () => {
    expect(
      shouldOfferExpansion({ ...base, elapsedMs: EXPANSION_OFFER_MS - 1 }),
    ).toBe(false);
    expect(
      shouldOfferExpansion({ ...base, elapsedMs: EXPANSION_OFFER_MS }),
    ).toBe(true);
  });

  it("does not ask again after the player answered or agreed", () => {
    const elapsedMs = EXPANSION_OFFER_MS * 2;
    expect(
      shouldOfferExpansion({ ...base, elapsedMs, hasAnsweredOffer: true }),
    ).toBe(false);
    expect(shouldOfferExpansion({ ...base, elapsedMs, isExpanded: true })).toBe(
      false,
    );
  });
});
