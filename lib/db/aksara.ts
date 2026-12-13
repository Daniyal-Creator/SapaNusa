import { buildAksaraLesson } from "@/lib/aksara/build-lesson";
import {
  AKSARA_SCRIPTS,
  findAksaraLesson,
  listAksaraLessons,
} from "@/lib/aksara/curriculum";
import { buildAksaraExplanation } from "@/lib/aksara/explanation";
import type { AksaraLesson, AksaraScript } from "@/lib/aksara/types";
import { buildAksaraUnits } from "@/lib/aksara/units";
import type { LanguageCode } from "@/lib/languages";
import type { AksaraExplanation } from "@/lib/validators/aksara-explanation";
import type { Unit } from "./learning";
import { getCompletedLessonIds } from "./progress";

// Materi aksara tetap di kode (ADR 0001); modul lain mengaksesnya hanya lewat fungsi di file ini.

export async function getAksaraUnits(
  languageCode: LanguageCode,
): Promise<Unit[]> {
  return buildAksaraUnits(
    AKSARA_SCRIPTS[languageCode],
    await getCompletedLessonIds(),
  );
}

/** Id Pelajaran Aksara yang sudah selesai untuk satu aksara, dalam urutan belajar. */
export async function getCompletedAksaraLessonIds(
  languageCode: LanguageCode,
): Promise<string[]> {
  const completedLessonIds = await getCompletedLessonIds();
  return listAksaraLessons(AKSARA_SCRIPTS[languageCode])
    .map(({ lessonId }) => lessonId)
    .filter((lessonId) => completedLessonIds.has(lessonId));
}

export type AksaraLessonContent = {
  script: AksaraScript;
  lesson: AksaraLesson;
};

/** Soal, Kartu Kenalan, dan aksaranya untuk satu Pelajaran Aksara, atau undefined bila id tidak dikenal. */
export async function getAksaraLesson(
  unitId: string,
  lessonId: string,
): Promise<AksaraLessonContent | undefined> {
  const located = findAksaraLesson(unitId, lessonId);
  const lesson = buildAksaraLesson(unitId, lessonId);
  return located && lesson && { script: located.script, lesson };
}

// Isinya sudah divalidasi skema oleh tes, jadi tidak diperiksa ulang setiap permintaan.
export async function getAksaraExplanation(
  unitId: string,
  lessonId: string,
): Promise<AksaraExplanation | undefined> {
  return buildAksaraExplanation(unitId, lessonId);
}
