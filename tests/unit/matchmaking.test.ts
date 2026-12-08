import { describe, expect, it } from "vitest";
import {
  canBeMatched,
  EXPANSION_OFFER_MS,
  getLevelGap,
  getLevelRange,
  shouldOfferExpansion,
} from "@/lib/game/matchmaking";

describe("canBeMatched", () => {
  const searching = (level: number, isExpanded = false) => ({
    level,
    maxLevelGap: getLevelGap(isExpanded),
  });

  it("allows a gap of two levels at first", () => {
    expect(canBeMatched(searching(4), searching(6))).toBe(true);
    expect(canBeMatched(searching(4), searching(2))).toBe(true);
    expect(canBeMatched(searching(4), searching(7))).toBe(false);
  });

  it("allows a gap of five levels once both agreed to expand", () => {
    expect(canBeMatched(searching(4, true), searching(9, true))).toBe(true);
    expect(canBeMatched(searching(4, true), searching(10, true))).toBe(false);
  });

  it("never stretches the gap for a player who did not agree", () => {
    expect(canBeMatched(searching(4, true), searching(8))).toBe(false);
    expect(canBeMatched(searching(8), searching(4, true))).toBe(false);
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
