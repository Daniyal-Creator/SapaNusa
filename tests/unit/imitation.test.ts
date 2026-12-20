import { describe, expect, it } from "vitest";
import { checkImitation } from "@/lib/tutor/imitation";

const CORRECT_SENTENCE = "Kula sampun sarapan sekul pecel";

describe("checkImitation", () => {
  it("passes when every word, including the focus word, is heard", () => {
    expect(
      checkImitation({
        correctSentence: CORRECT_SENTENCE,
        focusWords: ["sekul"],
        transcript: "Kula sampun sarapan sekul pecel",
      }),
    ).toEqual({ passed: true, missedFocusWords: [], score: 100 });
  });

  it("fails when the focus word is still wrong, even above 80% of words", () => {
    expect(
      checkImitation({
        correctSentence: CORRECT_SENTENCE,
        focusWords: ["sekul"],
        transcript: "Kula sampun sarapan sega pecel",
      }),
    ).toEqual({ passed: false, missedFocusWords: ["sekul"], score: 80 });
  });

  it("fails when the focus word is right but too many other words are missing", () => {
    expect(
      checkImitation({
        correctSentence: CORRECT_SENTENCE,
        focusWords: ["sekul"],
        transcript: "sekul pecel",
      }),
    ).toMatchObject({ passed: false, missedFocusWords: [] });
  });

  it("uses only the 80% rule when there are no focus words", () => {
    expect(
      checkImitation({
        correctSentence: CORRECT_SENTENCE,
        focusWords: [],
        transcript: "Kula sampun sarapan sega pecel",
      }).passed,
    ).toBe(true);
  });

  it("matches focus words regardless of capitals, accents, and punctuation", () => {
    expect(
      checkImitation({
        correctSentence: "Anu gedé, mangga.",
        focusWords: ["Gedé"],
        transcript: "anu gede mangga",
      }).passed,
    ).toBe(true);
  });

  it("tolerates words that Whisper merged", () => {
    expect(
      checkImitation({
        correctSentence: CORRECT_SENTENCE,
        focusWords: ["sampun"],
        transcript: "Kulasampun sarapan sekul pecel",
      }).passed,
    ).toBe(true);
  });

  it("fails when nothing was heard", () => {
    expect(
      checkImitation({
        correctSentence: CORRECT_SENTENCE,
        focusWords: ["sekul"],
        transcript: "",
      }),
    ).toEqual({ passed: false, missedFocusWords: ["sekul"], score: 0 });
  });
});
