import { questionSchema, type Question } from "@/lib/validators/question";
import { UNIT_LESSONS } from "./lesson-index";
import { buildUnitQuestions } from "./question-builder";

// Soal dibaca seperti baris tabel questions: bentuknya diperiksa skema Zod sebelum dipakai.
function buildQuestionIndex() {
  const questionsByLessonId = new Map<string, Question[]>();

  for (const { unitSeed, lessonIds } of UNIT_LESSONS) {
    buildUnitQuestions(unitSeed, lessonIds).forEach((questions, index) => {
      questionsByLessonId.set(
        lessonIds[index],
        questions.map((question) => questionSchema.parse(question)),
      );
    });
  }
  return questionsByLessonId;
}

const QUESTIONS_BY_LESSON_ID = buildQuestionIndex();

// Materi tetap di kode (ADR 0001); soal dirakit dari butir ajar setiap Pelajaran.
export async function getLessonQuestions(
  lessonId: string,
): Promise<Question[] | undefined> {
  return QUESTIONS_BY_LESSON_ID.get(lessonId);
}
