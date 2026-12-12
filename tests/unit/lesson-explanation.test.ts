import { describe, expect, it } from "vitest";
import { buildLessonId, buildUnitId } from "@/lib/content-ids";
import { getLessonExplanation } from "@/lib/db/lesson-explanations";
import { LESSON_SEEDS } from "@/lib/db/lesson-seeds";
import { getLessonQuestions } from "@/lib/db/lessons";
import { LANGUAGE_CODES } from "@/lib/languages";
import { lessonExplanationSchema } from "@/lib/validators/lesson-explanation";

const VALID_EXPLANATION = {
  explanation: "Kalimat pertama. Kalimat kedua.",
  words: [{ word: "Bapa", meaning: "Ayah" }],
  example: { sentence: "Ieu bapa abdi", translation: "Ini ayah saya" },
};

function lessonIdsOf(languageCode: (typeof LANGUAGE_CODES)[number]) {
  return LESSON_SEEDS[languageCode].flatMap((unitSeed, unitIndex) => {
    const unitId = buildUnitId(languageCode, unitIndex + 1);
    return {
      lessonIds: unitSeed.map((_, index) => buildLessonId(unitId, index + 1)),
      unitTestId: buildLessonId(unitId, unitSeed.length + 1),
    };
  });
}

const UNITS = LANGUAGE_CODES.flatMap(lessonIdsOf);
const LESSON_IDS = UNITS.flatMap(({ lessonIds }) => lessonIds);

describe("getLessonExplanation", () => {
  it.each(LESSON_IDS)("gives lesson %s a Penjelasan", async (lessonId) => {
    expect(await getLessonExplanation(lessonId)).toBeDefined();
  });

  it("gives no Penjelasan to a Tes Unit or an unknown lesson", async () => {
    for (const { unitTestId } of UNITS) {
      expect(await getLessonExplanation(unitTestId)).toBeUndefined();
    }
    expect(await getLessonExplanation("xx-unit-1-lesson-1")).toBeUndefined();
  });

  it.each(LESSON_IDS)(
    "only lists words that lesson %s asks about",
    async (lessonId) => {
      const explanation = await getLessonExplanation(lessonId);
      const questionText = JSON.stringify(await getLessonQuestions(lessonId));

      for (const { word } of explanation?.words ?? []) {
        expect(questionText).toContain(word);
      }
      expect(questionText).toContain(explanation?.example.translation);
    },
  );

  it("carries a Tingkat Tutur note only where the seed has one", async () => {
    const krama = await getLessonExplanation("jv-unit-1-lesson-2");
    const greeting = await getLessonExplanation("jv-unit-1-lesson-1");

    expect(krama?.note).toContain("krama");
    expect(greeting?.note).toBeUndefined();
  });
});

describe("lessonExplanationSchema", () => {
  it("accepts two to four sentences", () => {
    expect(lessonExplanationSchema.safeParse(VALID_EXPLANATION).success).toBe(
      true,
    );
  });

  it("does not end a sentence at a question mark inside it", () => {
    const result = lessonExplanationSchema.safeParse({
      ...VALID_EXPLANATION,
      explanation: "Kumaha damang? dipakai untuk bertanya kabar.",
    });

    expect(result.success).toBe(false);
  });

  it.each([
    ["one sentence", "Hanya satu kalimat."],
    ["five sentences", "Satu. Dua. Tiga. Empat. Lima."],
    ["more than sixty words", `${"kata ".repeat(61).trim()}. Kalimat kedua.`],
  ])("rejects an explanation with %s", (_, explanation) => {
    const result = lessonExplanationSchema.safeParse({
      ...VALID_EXPLANATION,
      explanation,
    });

    expect(result.success).toBe(false);
  });
});
