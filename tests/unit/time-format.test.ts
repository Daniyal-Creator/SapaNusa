import { describe, expect, it } from "vitest";
import { formatClockTime, formatMinutesSeconds } from "@/lib/time-format";

describe("formatMinutesSeconds", () => {
  it("shows minutes and two-digit seconds, never below zero", () => {
    expect(formatMinutesSeconds(125_000)).toBe("2:05");
    expect(formatMinutesSeconds(-1)).toBe("0:00");
  });
});

describe("formatClockTime", () => {
  it("shows the hour and minute in WIB, whatever the device time zone", () => {
    // 05.29 UTC = 12.29 WIB.
    expect(formatClockTime(Date.UTC(2026, 11, 18, 5, 29))).toBe("12.29");
  });
});
