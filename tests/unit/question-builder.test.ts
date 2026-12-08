import { describe, expect, it } from "vitest";
import { buildLessonId, buildUnitId } from "@/lib/content-ids";
import { LESSON_SEEDS, type UnitContentSeed } from "@/lib/db/lesson-seeds";
import { getLessonQuestions } from "@/lib/db/lessons";
import { buildUnitQuestions } from "@/lib/db/question-builder";
import { describeCorrectAnswer } from "@/lib/lesson/check-answer";
import { LANGUAGE_CODES } from "@/lib/languages";

const LESSON_IDS = ["l1", "l2", "l3", "l4", "test"];
const UNIT = LESSON_SEEDS.su[0];

function lowerCased(items: string[]) {
  return items.map((item) => item.toLowerCase());
}

describe("buildUnitQuestions", () => {
  const [firstLesson, secondLesson, , , unitTest] = buildUnitQuestions(
    UNIT,
    LESSON_IDS,
  );

  it("builds seven mixed questions per lesson and five for the unit test", () => {
    expect(firstLesson.map((question) => question.type)).toEqual([
      "multiple_choice",
      "multiple_choice",
      "arrange",
      "fill_blank",
      "multiple_choice",
      "multiple_choice",
      "speak",
    ]);
    expect(unitTest).toHaveLength(5);
    expect(unitTest.map((question) => question.type)).toContain("arrange");
    expect(unitTest.map((question) => question.type)).toContain("fill_blank");
    expect(unitTest.map((question) => question.type)).toContain("speak");
  });

  it("asks the meaning of a word and the word of a meaning", () => {
    const [meaningQuestion, , , , wordQuestion] = firstLesson;

    expect(meaningQuestion.prompt).toBe("Wilujeng enjing");
    expect(describeCorrectAnswer(meaningQuestion)).toBe("Selamat pagi");
    expect(wordQuestion.prompt).toBe("Selamat pagi");
    expect(describeCorrectAnswer(wordQuestion)).toBe("Wilujeng enjing");
  });

  it("scrambles the pieces away from the sentence order", () => {
    const arrange = secondLesson[2];

    if (arrange.type !== "arrange") throw new Error("Bukan soal susun kata.");
    expect(arrange.answer.words).toEqual(["Nami", "abdi", "Arya"]);
    expect(arrange.payload.pieces).not.toEqual(arrange.answer.words);
    expect([...arrange.payload.pieces].sort()).toEqual(
      [...arrange.answer.words].sort(),
    );
  });

  it("blanks one word and never offers the other words of the sentence", () => {
    const fillBlank = secondLesson[3];

    if (fillBlank.type !== "fill_blank")
      throw new Error("Bukan soal isi kalimat.");
    expect(fillBlank.payload).toMatchObject({ before: "Nami", after: "Arya" });
    expect(describeCorrectAnswer(fillBlank)).toBe("Nami abdi Arya");

    const wrongOptions = fillBlank.payload.options.filter(
      (_, index) => index !== fillBlank.answer.optionIndex,
    );
    expect(lowerCased(wrongOptions)).not.toContain("nami");
    expect(lowerCased(wrongOptions)).not.toContain("arya");
    expect(lowerCased(wrongOptions)).not.toContain("abdi");
  });

  it("builds the unit test from other lessons under its own ids", () => {
    expect(unitTest.map((question) => question.id)).toEqual([
      "test-question-1",
      "test-question-2",
      "test-question-3",
      "test-question-4",
      "test-question-5",
    ]);
    expect(unitTest[0].prompt).toBe(firstLesson[0].prompt);
  });

  it("fails when the blank word is not in the sentence", () => {
    const [firstSeed, ...otherSeeds] = UNIT;
    const brokenUnit: UnitContentSeed = [
      {
        ...firstSeed,
        sentence: [firstSeed.sentence[0], firstSeed.sentence[1], "tidak-ada"],
      },
      ...otherSeeds,
    ];

    expect(() => buildUnitQuestions(brokenUnit, LESSON_IDS)).toThrow();
  });

  it("fails when the unit has no lesson id left for its unit test", () => {
    expect(() => buildUnitQuestions(UNIT, LESSON_IDS.slice(0, 4))).toThrow();
  });
});

describe("lesson content", () => {
  const units = LANGUAGE_CODES.flatMap((languageCode) =>
    LESSON_SEEDS[languageCode].map((seed, unitIndex) => ({
      unitId: buildUnitId(languageCode, unitIndex + 1),
      seed,
    })),
  );

  it.each(units)(
    "has valid questions for every lesson of $unitId",
    async ({ unitId, seed }) => {
      for (let order = 1; order <= seed.length + 1; order += 1) {
        const questions = await getLessonQuestions(
          buildLessonId(unitId, order),
        );

        expect(questions).toHaveLength(order <= seed.length ? 7 : 5);
      }
    },
  );

  it.each(units)(
    "uses each word, meaning, and sentence word once in $unitId",
    ({ seed }) => {
      const words = lowerCased(
        seed.flatMap((lesson) => lesson.words.map(([word]) => word)),
      );
      const meanings = lowerCased(
        seed.flatMap((lesson) => lesson.words.map(([, meaning]) => meaning)),
      );

      expect(new Set(words).size).toBe(words.length);
      expect(new Set(meanings).size).toBe(meanings.length);
      for (const { sentence } of seed) {
        const sentenceWords = lowerCased(sentence[0].split(" "));
        expect(new Set(sentenceWords).size).toBe(sentenceWords.length);
      }
    },
  );

  it("knows no questions for a lesson that does not exist", async () => {
    expect(await getLessonQuestions("xx-unit-1-lesson-1")).toBeUndefined();
  });
});
