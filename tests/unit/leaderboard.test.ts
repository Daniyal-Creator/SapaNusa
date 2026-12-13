import { describe, expect, it } from "vitest";
import {
  formatRegion,
  getLeaderboardHref,
  parseLeaderboardScope,
  splitPodium,
} from "@/lib/leaderboard";

describe("leaderboard scope", () => {
  it("parses a language code and falls back to all", () => {
    expect(parseLeaderboardScope(undefined)).toBe("all");
    expect(parseLeaderboardScope("")).toBe("all");
    expect(parseLeaderboardScope("bali")).toBe("all");
    expect(parseLeaderboardScope("jv")).toBe("jv");
    expect(parseLeaderboardScope("su")).toBe("su");
    expect(parseLeaderboardScope(["su", "jv"])).toBe("su");
  });

  it("builds clean URLs for each scope", () => {
    expect(getLeaderboardHref("all")).toBe("/peringkat");
    expect(getLeaderboardHref("jv")).toBe("/peringkat?bahasa=jv");
    expect(getLeaderboardHref("su")).toBe("/peringkat?bahasa=su");
  });
});

describe("formatRegion", () => {
  it("prefers the regency, then the province, then a dash", () => {
    expect(formatRegion("Kota Bandung", "Jawa Barat")).toBe("Kota Bandung");
    expect(formatRegion(null, "Jawa Barat")).toBe("Jawa Barat");
    expect(formatRegion(null, null)).toBe("—");
  });
});

describe("splitPodium", () => {
  const rows = (count: number) =>
    Array.from({ length: count }, (_, index) => ({ rank: index + 1 }));

  it("always fills three podium slots, empty ones as null", () => {
    expect(splitPodium(rows(0))).toEqual({
      podium: [null, null, null],
      rest: [],
    });
    expect(splitPodium(rows(1)).podium).toEqual([{ rank: 1 }, null, null]);
    expect(splitPodium(rows(2)).podium).toEqual([
      { rank: 1 },
      { rank: 2 },
      null,
    ]);
    expect(splitPodium(rows(3))).toEqual({ podium: rows(3), rest: [] });
  });

  it("puts ranks four and beyond in the list", () => {
    expect(splitPodium(rows(4)).rest).toEqual([{ rank: 4 }]);
    expect(splitPodium(rows(10)).rest.map(({ rank }) => rank)).toEqual([
      4, 5, 6, 7, 8, 9, 10,
    ]);
  });
});
