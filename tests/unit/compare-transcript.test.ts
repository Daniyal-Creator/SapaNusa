import { describe, expect, it } from "vitest";
import { compareTranscript } from "@/lib/speech/compare";

const TARGET = "Punten, abdi bade naros.";

function correctness(target: string, transcript: string) {
  return compareTranscript(target, transcript).words.map(
    ({ isCorrect }) => isCorrect,
  );
}

describe("compareTranscript", () => {
  it("passes a transcript that says every word", () => {
    expect(compareTranscript(TARGET, "Punten, abdi bade naros.")).toEqual({
      words: [
        { word: "Punten,", isCorrect: true },
        { word: "abdi", isCorrect: true },
        { word: "bade", isCorrect: true },
        { word: "naros.", isCorrect: true },
      ],
      score: 100,
      passed: true,
    });
  });

  it("ignores capital letters, punctuation, and accents", () => {
    expect(compareTranscript(TARGET, "PUNTEN abdi... bade, naros!").score).toBe(
      100,
    );
    expect(compareTranscript("Anu gedé", "anu gede").score).toBe(100);
  });

  it("marks a missing word wrong without moving the words after it", () => {
    const result = compareTranscript(TARGET, "punten abdi naros");

    expect(result.words.map(({ isCorrect }) => isCorrect)).toEqual([
      true,
      true,
      false,
      true,
    ]);
    expect(result.score).toBe(75);
    expect(result.passed).toBe(false);
  });

  it("ignores extra words that were not in the sentence", () => {
    expect(compareTranscript(TARGET, "punten abdi eh bade naros").score).toBe(
      100,
    );
  });

  it("marks a different word wrong", () => {
    expect(correctness(TARGET, "punten abdi bade narik")).toEqual([
      true,
      true,
      true,
      false,
    ]);
  });

  it("accepts a word that is exactly 80% similar and rejects one below it", () => {
    expect(correctness("naros", "naris")).toEqual([true]);
    expect(correctness("abdi", "abda")).toEqual([false]);
  });

  it("passes a sentence with exactly 80% of its words right and fails below it", () => {
    const target = "satu dua tiga empat lima";

    expect(compareTranscript(target, "satu dua tiga empat xxxxx").passed).toBe(
      true,
    );
    expect(compareTranscript(target, "satu dua tiga xxxx xxxxx").passed).toBe(
      false,
    );
  });

  it("counts only the words that keep the spoken order", () => {
    expect(correctness("satu dua tiga", "tiga dua satu")).toEqual([
      true,
      false,
      false,
    ]);
  });

  it("uses a heard word only once", () => {
    expect(correctness("abdi abdi", "abdi")).toEqual([true, false]);
  });

  it("fails when nothing was heard", () => {
    expect(compareTranscript(TARGET, "")).toMatchObject({
      score: 0,
      passed: false,
    });
  });

  it("fails an empty sentence instead of passing it", () => {
    expect(compareTranscript("", "punten")).toEqual({
      words: [],
      score: 0,
      passed: false,
    });
  });

  it("accepts two words that Whisper heard as one", () => {
    expect(correctness("Kula sampun sarapan", "Kulasampun Sarapan")).toEqual([
      true,
      true,
      true,
    ]);
  });

  it("accepts one word that Whisper heard as two", () => {
    expect(correctness("Wilujeng enjing", "Wilu jeng enjing")).toEqual([
      true,
      true,
    ]);
  });
});
