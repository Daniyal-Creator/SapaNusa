import { describe, expect, it } from "vitest";
import { judgeRecording } from "@/lib/speech/hold-to-talk";

describe("judgeRecording", () => {
  it("sends a held recording with enough voice", () => {
    expect(judgeRecording({ durationMs: 2_000, voicedMs: 1_200 })).toBe("send");
  });

  it("drops a tap that was not held long enough", () => {
    expect(judgeRecording({ durationMs: 250, voicedMs: 200 })).toBe(
      "too-short",
    );
  });

  it("treats a held recording with almost no voice as unclear", () => {
    expect(judgeRecording({ durationMs: 3_000, voicedMs: 100 })).toBe(
      "unclear",
    );
  });

  it("sends a recording right at the limits", () => {
    expect(judgeRecording({ durationMs: 400, voicedMs: 300 })).toBe("send");
  });
});
