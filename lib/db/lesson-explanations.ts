import {
  lessonExplanationSchema,
  type LessonExplanation,
} from "@/lib/validators/lesson-explanation";
import { UNIT_LESSONS } from "./lesson-index";
import type { LessonSeed } from "./lesson-seeds";

// Kosakata dan contoh kalimat diambil dari seed yang sama dengan Soal, jadi keduanya tidak bisa bertentangan.
function toExplanation({ explanation, note, words, sentence }: LessonSeed) {
  const [exampleSentence, translation] = sentence;
  return lessonExplanationSchema.parse({
    explanation,
    words: words.map(([word, meaning]) => ({ word, meaning })),
    example: { sentence: exampleSentence, translation },
    note,
  });
}

// Tes Unit tidak punya seed sendiri, jadi tidak punya Penjelasan.
function buildExplanationIndex() {
  const explanationsByLessonId = new Map<string, LessonExplanation>();

  for (const { unitSeed, lessonIds } of UNIT_LESSONS) {
    unitSeed.forEach((lessonSeed, index) => {
      explanationsByLessonId.set(lessonIds[index], toExplanation(lessonSeed));
    });
  }
  return explanationsByLessonId;
}

const EXPLANATIONS_BY_LESSON_ID = buildExplanationIndex();

// Materi tetap di kode (ADR 0001).
export async function getLessonExplanation(
  lessonId: string,
): Promise<LessonExplanation | undefined> {
  return EXPLANATIONS_BY_LESSON_ID.get(lessonId);
}
