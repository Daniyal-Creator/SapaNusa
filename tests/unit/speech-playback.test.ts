import { describe, expect, it } from "vitest";
import { isPlaybackBusy } from "@/hooks/use-speech-playback";

describe("isPlaybackBusy", () => {
  it("counts preparing and playing as busy so the button ignores repeat taps", () => {
    expect(isPlaybackBusy("loading")).toBe(true);
    expect(isPlaybackBusy("playing")).toBe(true);
  });

  it("lets the button play again when idle or after a failure", () => {
    expect(isPlaybackBusy("idle")).toBe(false);
    expect(isPlaybackBusy("failed")).toBe(false);
  });
});
