import { describe, expect, it } from "vitest";
import { countStreakDays } from "@/lib/streak";

// 8 Desember 2026 pukul 10.00 WIB.
const NOW = new Date("2026-12-08T03:00:00Z");

describe("countStreakDays", () => {
  it("is zero without any activity", () => {
    expect(countStreakDays([], NOW)).toBe(0);
  });

  it("counts consecutive WIB days ending today", () => {
    const activity = [
      "2026-12-08T01:00:00Z",
      "2026-12-07T05:00:00Z",
      "2026-12-07T09:00:00Z",
      "2026-12-06T12:00:00Z",
    ].map((time) => new Date(time));
    expect(countStreakDays(activity, NOW)).toBe(3);
  });

  it("keeps yesterday's streak alive before today's first activity", () => {
    const activity = ["2026-12-07T05:00:00Z", "2026-12-06T05:00:00Z"].map(
      (time) => new Date(time),
    );
    expect(countStreakDays(activity, NOW)).toBe(2);
  });

  it("resets after a whole day without activity", () => {
    const activity = ["2026-12-06T05:00:00Z"].map((time) => new Date(time));
    expect(countStreakDays(activity, NOW)).toBe(0);
  });

  it("uses midnight in WIB, not UTC", () => {
    // 7 Des 23.30 WIB dan 8 Des 00.30 WIB: dua hari WIB berbeda, padahal sama-sama 7 Des di UTC.
    const activity = ["2026-12-07T16:30:00Z", "2026-12-07T17:30:00Z"].map(
      (time) => new Date(time),
    );
    expect(countStreakDays(activity, NOW)).toBe(2);
  });
});
