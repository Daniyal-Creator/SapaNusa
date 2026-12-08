import { describe, expect, it } from "vitest";
import {
  fitTranscriptionHint,
  MAX_TRANSCRIPTION_HINT_CHARACTERS,
} from "@/lib/speech/transcription-hint";

describe("fitTranscriptionHint", () => {
  it("joins the likely phrases in order", () => {
    expect(fitTranscriptionHint(["sugeng siang", "badhe tumbas"])).toBe(
      "sugeng siang badhe tumbas",
    );
  });

  it("drops whole phrases that would pass the limit", () => {
    const long = "a".repeat(MAX_TRANSCRIPTION_HINT_CHARACTERS - 5);
    expect(fitTranscriptionHint([long, "pinten", "ok"])).toBe(`${long} ok`);
  });

  it("cuts a single phrase that is longer than the limit", () => {
    const tooLong = "b".repeat(MAX_TRANSCRIPTION_HINT_CHARACTERS + 10);
    expect(fitTranscriptionHint([tooLong])).toHaveLength(
      MAX_TRANSCRIPTION_HINT_CHARACTERS,
    );
  });
});
