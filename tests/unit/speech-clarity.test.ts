import { describe, expect, it } from "vitest";
import { isUnclearSpeech } from "@/lib/speech/speech-clarity";

// Diambil dari jawaban Groq untuk kalimat Jawa yang jelas (19 Desember 2026).
const CLEAR_SEGMENT = { avg_logprob: -0.3, no_speech_prob: 0 };

describe("isUnclearSpeech", () => {
  it("accepts speech that Whisper heard with confidence", () => {
    expect(isUnclearSpeech("Kula sampun sarapan", [CLEAR_SEGMENT])).toBe(false);
  });

  it("flags audio that is probably silence", () => {
    expect(
      isUnclearSpeech("Kula", [{ avg_logprob: -0.3, no_speech_prob: 0.8 }]),
    ).toBe(true);
  });

  it("flags speech that Whisper heard with little confidence", () => {
    expect(
      isUnclearSpeech("Kula sampun", [
        { avg_logprob: -1.4, no_speech_prob: 0 },
      ]),
    ).toBe(true);
  });

  it("judges by the average over all segments, weighted equally", () => {
    expect(
      isUnclearSpeech("Kula sampun sarapan sekul", [
        CLEAR_SEGMENT,
        { avg_logprob: -1.2, no_speech_prob: 0 },
      ]),
    ).toBe(false);
  });

  it("flags an empty transcript", () => {
    expect(isUnclearSpeech("  ", [CLEAR_SEGMENT])).toBe(true);
  });

  it("flags a transcript without segments", () => {
    expect(isUnclearSpeech("Kula", [])).toBe(true);
  });
});
