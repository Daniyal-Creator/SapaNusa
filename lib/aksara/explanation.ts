import type { AksaraExplanation } from "@/lib/validators/aksara-explanation";
import { findAksaraLesson, spellWord } from "./curriculum";

/** Penjelasan sebuah Pelajaran Aksara dengan contoh yang sudah ditulis dalam aksara, atau undefined bila tidak ada. */
export function buildAksaraExplanation(
  unitId: string,
  lessonId: string,
): AksaraExplanation | undefined {
  const located = findAksaraLesson(unitId, lessonId);
  const seed = located?.lesson.explanation;
  if (!located || !seed) return undefined;

  return {
    text: seed.text,
    examples: seed.examples.map((word) => ({
      latin: word.latin,
      meaning: word.meaning,
      aksara: spellWord(located.script, word),
    })),
    ...(seed.note && { note: seed.note }),
  };
}
