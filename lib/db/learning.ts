import { and, asc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
import { requireCurrentUserId } from "@/lib/auth";
import { ROOM_RETURN_PARAM } from "@/lib/game/room";
import {
  isLanguageCode,
  LANGUAGE_CODES,
  type LanguageCode,
} from "@/lib/languages";
import { buildLessonId, buildUnitId } from "@/lib/content-ids";
import { countStreakDays } from "@/lib/streak";
import { LESSON_XP_REWARD } from "@/lib/xp";
import { db } from "./client";
import { UNIT_SEEDS } from "./fixtures";
import { getCompletedLessonIds } from "./progress";
import { profiles, userLanguages, xpEvents } from "./schema";

export const ONBOARDING_PATH = "/onboarding";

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
  /** Bahasa Aktif yang tersimpan; null bila belum pernah dipilih atau tidak dikenal. */
  savedActiveLanguageCode: LanguageCode | null;
};

export async function findProfile(userId: string) {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, userId));
  return profile;
}

export async function getTargetLanguages(
  userId: string,
): Promise<TargetLanguage[]> {
  const rows = await db
    .select({ code: userLanguages.languageCode, xp: userLanguages.xp })
    .from(userLanguages)
    .where(
      and(eq(userLanguages.userId, userId), eq(userLanguages.role, "learning")),
    )
    .orderBy(asc(userLanguages.createdAt));
  return rows.flatMap(({ code, xp }) =>
    isLanguageCode(code) ? [{ code, xp }] : [],
  );
}

export async function getStreakDays(userId: string): Promise<number> {
  const activity = await db
    .select({ createdAt: xpEvents.createdAt })
    .from(xpEvents)
    .where(eq(xpEvents.userId, userId));
  return countStreakDays(
    activity.map(({ createdAt }) => createdAt),
    new Date(),
  );
}

// XP satu Bahasa Target; 0 bila pengguna tidak mempelajari bahasa itu.
export async function getTargetLanguageXp(
  userId: string,
  languageCode: string,
  reader: Pick<typeof db, "select"> = db,
): Promise<number> {
  const [language] = await reader
    .select({ xp: userLanguages.xp })
    .from(userLanguages)
    .where(
      and(
        eq(userLanguages.userId, userId),
        eq(userLanguages.languageCode, languageCode),
        eq(userLanguages.role, "learning"),
      ),
    );
  return language?.xp ?? 0;
}

export async function isCurrentUserOnboarded(): Promise<boolean> {
  const profile = await findProfile(await requireCurrentUserId());
  return Boolean(profile?.onboardedAt);
}

/** Masuk Room lewat kode tidak memeriksa syarat Pelajaran, tetapi tetap butuh onboarding; Room-nya dibawa agar bisa kembali. */
export async function requireOnboardedRoomPlayer(
  roomPath: string,
): Promise<void> {
  if (await isCurrentUserOnboarded()) return;
  const params = new URLSearchParams({ [ROOM_RETURN_PARAM]: roomPath });
  redirect(`${ONBOARDING_PATH}?${params}`);
}

// Pelajar yang sedang masuk. Yang belum menyelesaikan onboarding dikirim ke onboarding dulu.
// cache() membuat layout dan halaman dalam satu permintaan berbagi satu query.
export const getLearner = cache(async (): Promise<Learner> => {
  const userId = await requireCurrentUserId();
  const profile = await findProfile(userId);
  if (!profile?.onboardedAt) redirect(ONBOARDING_PATH);
  const [streakDays, targetLanguages] = await Promise.all([
    getStreakDays(userId),
    getTargetLanguages(userId),
  ]);

  return {
    id: userId,
    nickname: profile.nickname,
    province: profile.province ?? "",
    streakDays,
    targetLanguages,
    savedActiveLanguageCode:
      profile.activeLanguageCode && isLanguageCode(profile.activeLanguageCode)
        ? profile.activeLanguageCode
        : null,
  };
});

// Materi dari kode (ADR 0001), ditandai selesai menurut progres pengguna yang sedang masuk.
export async function getUnits(languageCode: LanguageCode): Promise<Unit[]> {
  return buildVocabularyUnits(languageCode, await getCompletedLessonIds());
}

/** Unit kosakata satu bahasa, ditandai selesai menurut Pelajaran lulus yang diberikan. */
export function buildVocabularyUnits(
  languageCode: LanguageCode,
  completedLessonIds: ReadonlySet<string>,
): Unit[] {
  return UNIT_SEEDS[languageCode].map((unitSeed, unitIndex) => {
    const unitId = buildUnitId(languageCode, unitIndex + 1);

    return {
      id: unitId,
      languageCode,
      order: unitIndex + 1,
      title: unitSeed.title,
      lessons: unitSeed.lessons.map((lessonSeed, lessonIndex) => {
        const id = buildLessonId(unitId, lessonIndex + 1);
        return {
          id,
          order: lessonIndex + 1,
          title: lessonSeed.title,
          description: lessonSeed.description,
          xpReward: LESSON_XP_REWARD,
          isCompleted: completedLessonIds.has(id),
        };
      }),
    };
  });
}

export async function getUnit(unitId: string): Promise<Unit | undefined> {
  const unitsPerLanguage = await Promise.all(LANGUAGE_CODES.map(getUnits));

  return unitsPerLanguage.flat().find((unit) => unit.id === unitId);
}
