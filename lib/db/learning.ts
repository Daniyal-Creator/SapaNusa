import { LANGUAGE_CODES, type LanguageCode } from "@/lib/languages";
import { LESSON_XP_REWARD } from "@/lib/xp";
import {
  COMPLETED_LESSONS_PER_UNIT,
  DEMO_LEARNER,
  UNIT_SEEDS,
} from "./fixtures";

export type Lesson = {
  id: string;
  order: number;
  title: string;
  description: string;
  xpReward: number;
  isCompleted: boolean;
};

export type Unit = {
  id: string;
  languageCode: LanguageCode;
  order: number;
  title: string;
  lessons: Lesson[];
};

export type TargetLanguage = {
  code: LanguageCode;
  xp: number;
};

export type Learner = {
  id: string;
  nickname: string;
  province: string;
  streakDays: number;
  targetLanguages: TargetLanguage[];
};

export function buildUnitId(languageCode: LanguageCode, order: number) {
  return `${languageCode}-unit-${order}`;
}

export function buildLessonId(unitId: string, order: number) {
  return `${unitId}-lesson-${order}`;
}

// shortcut: membaca data contoh, ganti dengan query Drizzle saat backend dipasang.
export async function getLearner(): Promise<Learner> {
  return DEMO_LEARNER;
}

// shortcut: membaca data contoh, ganti dengan query Drizzle saat backend dipasang.
export async function getUnits(languageCode: LanguageCode): Promise<Unit[]> {
  const completedPerUnit = COMPLETED_LESSONS_PER_UNIT[languageCode];

  return UNIT_SEEDS[languageCode].map((unitSeed, unitIndex) => {
    const unitId = buildUnitId(languageCode, unitIndex + 1);

    return {
      id: unitId,
      languageCode,
      order: unitIndex + 1,
      title: unitSeed.title,
      lessons: unitSeed.lessons.map((lessonSeed, lessonIndex) => ({
        id: buildLessonId(unitId, lessonIndex + 1),
        order: lessonIndex + 1,
        title: lessonSeed.title,
        description: lessonSeed.description,
        xpReward: LESSON_XP_REWARD,
        isCompleted: lessonIndex < completedPerUnit[unitIndex],
      })),
    };
  });
}

// shortcut: membaca data contoh, ganti dengan query Drizzle saat backend dipasang.
export async function getUnit(unitId: string): Promise<Unit | undefined> {
  const unitsPerLanguage = await Promise.all(LANGUAGE_CODES.map(getUnits));

  return unitsPerLanguage.flat().find((unit) => unit.id === unitId);
}
