import { describe, expect, it } from "vitest";
import { getWaitingMood } from "@/lib/lesson/bored-mood";

describe("getWaitingMood", () => {
  it("turns an idle Nusa bored once the player is inactive", () => {
    expect(getWaitingMood("idle", true)).toBe("bored");
  });

  it("keeps an idle Nusa idle while the player is active", () => {
    expect(getWaitingMood("idle", false)).toBe("idle");
  });

  it.each(["talk", "happy", "sad", "think", "wave"] as const)(
    "never interrupts the %s reaction",
    (mood) => {
      expect(getWaitingMood(mood, true)).toBe(mood);
    },
  );
});
