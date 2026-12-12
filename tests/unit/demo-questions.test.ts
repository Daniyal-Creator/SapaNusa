import { describe, expect, it } from "vitest";
import {
  buildDemoQuestions,
  DEMO_QUESTION_COUNT,
  getDemoEntries,
} from "@/lib/game/demo-questions";
import { REGIONAL_LANGUAGES } from "@/lib/map/regional-languages";

const steadyRandom = () => 0.42;

describe("getDemoEntries", () => {
  it.each(REGIONAL_LANGUAGES.map((language) => [language.name, language]))(
    "Bahasa %s punya cukup contoh untuk demo",
    (_, language) => {
      expect(getDemoEntries(language).length).toBeGreaterThanOrEqual(
        DEMO_QUESTION_COUNT,
      );
    },
  );
});

describe("buildDemoQuestions", () => {
  it.each(REGIONAL_LANGUAGES.map((language) => [language.name, language]))(
    "membuat tiga soal Bahasa %s dengan satu jawaban benar",
    (_, language) => {
      const questions = buildDemoQuestions(language, steadyRandom);
      const meanings = getDemoEntries(language).map((entry) => entry.meaning);

      expect(questions).toHaveLength(DEMO_QUESTION_COUNT);
      questions.forEach((question) => {
        expect(new Set(question.options).size).toBe(question.options.length);
        expect(meanings).toContain(
          question.options[question.correctOptionIndex],
        );
      });
    },
  );

  it("tidak mengulang soal yang sama dalam satu demo", () => {
    const [javanese] = REGIONAL_LANGUAGES;
    const prompts = buildDemoQuestions(javanese, Math.random).map(
      (question) => question.prompt,
    );
    expect(new Set(prompts).size).toBe(DEMO_QUESTION_COUNT);
  });
});
