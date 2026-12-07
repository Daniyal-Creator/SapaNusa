import type { Lesson, Unit } from "@/lib/db/learning";

export type LessonStatus = "completed" | "current" | "locked";

export type PathLesson = Lesson & {
  status: LessonStatus;
  isUnitTest: boolean;
};

export type PathUnit = Omit<Unit, "lessons"> & {
  lessons: PathLesson[];
  status: LessonStatus;
  completedCount: number;
};

export function buildLearningPath(units: Unit[]): PathUnit[] {
  const currentLessonId = units
    .flatMap((unit) => unit.lessons)
    .find((lesson) => !lesson.isCompleted)?.id;

  return units.map((unit) => {
    const lessons = unit.lessons.map((lesson, index) => ({
      ...lesson,
      status: getLessonStatus(lesson, currentLessonId),
      // Tes Unit selalu pelajaran terakhir dalam unitnya.
      isUnitTest: index === unit.lessons.length - 1,
    }));

    return {
      ...unit,
      lessons,
      status: getUnitStatus(lessons),
      completedCount: lessons.filter((lesson) => lesson.status === "completed")
        .length,
    };
  });
}

export function getCurrentUnit(path: PathUnit[]): PathUnit | undefined {
  return path.find((unit) => unit.status === "current") ?? path.at(-1);
}

function getLessonStatus(
  lesson: Lesson,
  currentLessonId: string | undefined,
): LessonStatus {
  if (lesson.isCompleted) return "completed";
  return lesson.id === currentLessonId ? "current" : "locked";
}

function getUnitStatus(lessons: PathLesson[]): LessonStatus {
  if (lessons.every((lesson) => lesson.status === "completed"))
    return "completed";
  return lessons.some((lesson) => lesson.status === "current")
    ? "current"
    : "locked";
}
