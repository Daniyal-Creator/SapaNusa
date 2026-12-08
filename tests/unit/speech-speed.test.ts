import { describe, expect, it } from "vitest";
import { getSpeechSpeed } from "@/lib/speech/speech-speed";

describe("getSpeechSpeed", () => {
  it("slows Nusa down a little for beginners", () => {
    expect(getSpeechSpeed("normal", 1)).toBe(0.9);
    expect(getSpeechSpeed("normal", 2)).toBe(0.9);
  });

  it("speaks at the natural pace once the learner has grown", () => {
    expect(getSpeechSpeed("normal", 3)).toBe(1);
  });

  it("keeps the slow button the slowest at every level", () => {
    expect(getSpeechSpeed("slow", 1)).toBe(0.75);
    expect(getSpeechSpeed("slow", 10)).toBe(0.75);
  });
});
