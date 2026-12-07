import { LANGUAGE_CODES } from "@/lib/languages";
import { questionSchema, type Question } from "@/lib/validators/question";
import { buildLessonId, buildUnitId } from "./learning";
import { LESSON_SEEDS } from "./lesson-seeds";
import { buildUnitQuestions } from "./question-builder";

// Soal dibaca seperti baris tabel questions: bentuknya diperiksa skema Zod sebelum dipakai.
function buildQuestionIndex() {
  const questionsByLessonId = new Map<string, Question[]>();

  for (const languageCode of LANGUAGE_CODES) {
    LESSON_SEEDS[languageCode].forEach((unitSeed, unitIndex) => {
      const unitId = buildUnitId(languageCode, unitIndex + 1);
      const lessonIds = Array.from(
        { length: unitSeed.length + 1 },
        (_, index) => buildLessonId(unitId, index + 1),
      );

      buildUnitQuestions(unitSeed, lessonIds).forEach((questions, index) => {
        questionsByLessonId.set(
          lessonIds[index],
          questions.map((question) => questionSchema.parse(question)),
        );
      });
    });
  }
  return questionsByLessonId;
}

const QUESTIONS_BY_LESSON_ID = buildQuestionIndex();

// shortcut: soal dibangun dari butir ajar contoh, ganti dengan query tabel questions saat backend dipasang.
export async function getLessonQuestions(
  lessonId: string,
): Promise<Question[] | undefined> {
  return QUESTIONS_BY_LESSON_ID.get(lessonId);
}
