import { describe, expect, it } from "vitest";
import { takeRateLimitSlot } from "@/lib/rate-limit";

const LIMIT = { maxRequests: 2, windowMs: 60_000 };

describe("takeRateLimitSlot", () => {
  it("allows requests up to the limit inside the window", () => {
    const first = takeRateLimitSlot([], 1_000, LIMIT);
    const second = takeRateLimitSlot(first.recentRequests, 2_000, LIMIT);
    expect(first.isAllowed).toBe(true);
    expect(second.isAllowed).toBe(true);
    expect(takeRateLimitSlot(second.recentRequests, 3_000, LIMIT)).toEqual({
      isAllowed: false,
      recentRequests: [1_000, 2_000],
    });
  });

  it("forgets requests older than the window", () => {
    expect(takeRateLimitSlot([1_000, 2_000], 61_500, LIMIT)).toEqual({
      isAllowed: true,
      recentRequests: [2_000, 61_500],
    });
  });
});
