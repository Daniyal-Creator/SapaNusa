import type { Unit } from "@/lib/db/learning";
import type { ComebackStatus } from "./status";

/** /belajar?simulasi=beruntun-putus memunculkan sapaan "Balik Belajar" tanpa data backend. */
export const COMEBACK_SIMULATION_PARAM = "simulasi";
export const COMEBACK_SIMULATION_VALUE = "beruntun-putus";

export function isComebackSimulation(
  requested: string | string[] | undefined,
): boolean {
  return requested === COMEBACK_SIMULATION_VALUE;
}

/** Data contoh untuk demo: lanjut dari Pelajaran pertama yang belum selesai, atau Pelajaran terakhir bila semua selesai. */
export function buildSimulatedComeback(units: Unit[]): ComebackStatus | null {
  const lessons = units.flatMap((unit) =>
    unit.lessons.map((lesson) => ({ unit, lesson })),
  );
  const resume =
    lessons.find(({ lesson }) => !lesson.isCompleted) ?? lessons.at(-1);
  if (!resume) return null;

  return {
    isStreakBroken: true,
    resumeLesson: {
      unitId: resume.unit.id,
      lessonId: resume.lesson.id,
      title: resume.lesson.title,
    },
  };
}
