import { describe, expect, it } from "vitest";
import {
  getHighestBadgeTier,
  BADGE_TIERS,
  getBadgeTier,
  getBadgeUpgrade,
  getNextBadgeTier,
} from "@/lib/achievement/badges";

describe("badge tiers", () => {
  it("lists tiers in increasing XP order", () => {
    const thresholds = BADGE_TIERS.map(({ minXp }) => minXp);
    expect(thresholds).toEqual([...thresholds].sort((a, b) => a - b));
  });

  it("returns no badge before the first threshold", () => {
    expect(getBadgeTier(0)).toBeNull();
    expect(getBadgeTier(99)).toBeNull();
  });

  it("returns the highest tier reached", () => {
    expect(getBadgeTier(100)?.id).toBe("tunas");
    expect(getBadgeTier(1499)?.id).toBe("penjelajah");
    expect(getBadgeTier(6000)?.id).toBe("pusaka");
    expect(getBadgeTier(99999)?.id).toBe("pusaka");
  });

  it("returns the next tier still to be earned", () => {
    expect(getNextBadgeTier(0)?.id).toBe("tunas");
    expect(getNextBadgeTier(500)?.id).toBe("pencerita");
    expect(getNextBadgeTier(6000)).toBeNull();
  });
});

describe("getBadgeUpgrade", () => {
  it("returns the new tier when earned XP crosses a threshold", () => {
    expect(getBadgeUpgrade(90, 20)?.id).toBe("tunas");
    expect(getBadgeUpgrade(2990, 30)?.id).toBe("duta");
  });

  it("returns the highest tier when several thresholds are crossed at once", () => {
    expect(getBadgeUpgrade(0, 600)?.id).toBe("penjelajah");
  });

  it("returns null when the tier does not change", () => {
    expect(getBadgeUpgrade(100, 20)).toBeNull();
    expect(getBadgeUpgrade(0, 50)).toBeNull();
    expect(getBadgeUpgrade(6000, 500)).toBeNull();
  });
});

describe("getHighestBadgeTier", () => {
  it("takes the badge of the Bahasa Target with the most XP", () => {
    expect(getHighestBadgeTier([0, 3000, 250])?.id).toBe("duta");
  });

  it("returns null without any badge or any language", () => {
    expect(getHighestBadgeTier([0])).toBeNull();
    expect(getHighestBadgeTier([])).toBeNull();
  });
});
