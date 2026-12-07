import { describe, expect, it } from "vitest";
import type { VocabularyEntry } from "@/lib/db/vocabulary";
import { ROUND_COUNT } from "@/lib/game/duel";
import { buildDuelQuestions, getPromptWord } from "@/lib/game/duel-questions";

const VOCABULARY: VocabularyEntry[] = Array.from(
  { length: 20 },
  (_, index) => ({
    word: `kata-${index}`,
    indonesianMeaning: `arti-${index}`,
  }),
);

const LOW_DRAW = () => 0;
const HIGH_DRAW = () => 0.99;

describe("buildDuelQuestions", () => {
  it("builds one question per round with four distinct options", () => {
    const questions = buildDuelQuestions(VOCABULARY, LOW_DRAW);

    expect(questions).toHaveLength(ROUND_COUNT);
    for (const { options } of questions) {
      expect(new Set(options).size).toBe(4);
    }
  });

  it("asks every word at most once in a match", () => {
    const questions = buildDuelQuestions(VOCABULARY, LOW_DRAW);

    expect(new Set(questions.map(({ entry }) => entry)).size).toBe(ROUND_COUNT);
  });

  it("asks for the regional word when the direction draw is low", () => {
    const [question] = buildDuelQuestions(VOCABULARY, LOW_DRAW);

    expect(question.direction).toBe("to-regional");
    expect(getPromptWord(question)).toBe(question.entry.indonesianMeaning);
    expect(question.options[question.correctOptionIndex]).toBe(
      question.entry.word,
    );
  });

  it("asks for the Indonesian meaning when the direction draw is high", () => {
    const [question] = buildDuelQuestions(VOCABULARY, HIGH_DRAW);

    expect(question.direction).toBe("to-indonesian");
    expect(getPromptWord(question)).toBe(question.entry.word);
    expect(question.options[question.correctOptionIndex]).toBe(
      question.entry.indonesianMeaning,
    );
  });

  it("refuses a vocabulary that is too small for one match", () => {
    expect(() =>
      buildDuelQuestions(VOCABULARY.slice(0, ROUND_COUNT - 1), LOW_DRAW),
    ).toThrow();
  });
});
