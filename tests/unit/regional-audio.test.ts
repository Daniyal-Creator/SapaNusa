import { describe, expect, it } from "vitest";
import { findRegionalAudioSamples } from "@/lib/map/regional-audio";
import { REGIONAL_LANGUAGES } from "@/lib/map/regional-languages";

describe("findRegionalAudioSamples", () => {
  it("provides at least two MP3 speech-register samples for every regional language", () => {
    for (const language of REGIONAL_LANGUAGES) {
      const samples = findRegionalAudioSamples(language.code);
      expect(samples.length).toBeGreaterThanOrEqual(2);
      for (const sample of samples) {
        expect(sample.audioUrl.startsWith("/audio/")).toBe(true);
        expect(sample.audioUrl.endsWith(".mp3")).toBe(true);
      }
    }
  });

  it("provides three speech registers for Javanese, Sundanese, and Balinese", () => {
    expect(findRegionalAudioSamples("jv")).toHaveLength(3);
    expect(findRegionalAudioSamples("su")).toHaveLength(3);
    expect(findRegionalAudioSamples("ban")).toHaveLength(3);
  });

  it("returns an empty array for unknown language codes", () => {
    expect(findRegionalAudioSamples("unknown")).toEqual([]);
  });
});
