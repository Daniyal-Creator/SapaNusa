import { eq } from "drizzle-orm";
import { buildLessonId, buildUnitId } from "@/lib/content-ids";
import { LANGUAGE_CODES, type LanguageCode } from "@/lib/languages";
import { db } from "./client";
import { joinLanguageGroup } from "./language-groups";
import { getLessonQuestions } from "./lessons";
import { lessonProgress, profiles, userLanguages, xpEvents } from "./schema";

// Pelajar contoh untuk akun demo juri dan akun tes e2e: sudah onboarding dan punya dua Bahasa Target.
const DEMO_PROFILE = {
  nickname: "Arya",
  province: "Jawa Timur",
  regency: "Kota Malang",
};
const DEMO_TARGET_LANGUAGES: { code: LanguageCode; xp: number }[] = [
  { code: "su", xp: 440 },
  { code: "jv", xp: 562 },
];

// Jumlah Pelajaran lulus per Unit, berurutan: Unit pertama kedua bahasa selesai, sehingga semua game terbuka.
const DEMO_COMPLETED_LESSONS_PER_UNIT: Record<LanguageCode, number[]> = {
  su: [5, 2, 0],
  jv: [5, 5, 2],
};

function listDemoCompletedLessonIds() {
  return LANGUAGE_CODES.flatMap((languageCode) =>
    DEMO_COMPLETED_LESSONS_PER_UNIT[languageCode].flatMap(
      (completedCount, unitIndex) => {
        const unitId = buildUnitId(languageCode, unitIndex + 1);
        return Array.from({ length: completedCount }, (_, lessonIndex) =>
          buildLessonId(unitId, lessonIndex + 1),
        );
      },
    ),
  );
}

async function seedDemoProgress(userId: string) {
  await db.delete(lessonProgress).where(eq(lessonProgress.userId, userId));
  const rows = await Promise.all(
    listDemoCompletedLessonIds().map(async (lessonId) => {
      const questionCount = (await getLessonQuestions(lessonId))?.length ?? 0;
      return { userId, lessonId, bestScore: questionCount, questionCount };
    }),
  );
  await db.insert(lessonProgress).values(rows);
}

const DAY_MS = 24 * 60 * 60 * 1000;
const DEMO_XP_REFERENCE = "demo-seed";

// XP tiap Bahasa Target dibagi rata ke beberapa hari terakhir, sehingga Hari Beruntun terlihat dan jumlahnya tetap sama.
async function seedDemoXpHistory(userId: string, streakDays: number) {
  await db.delete(xpEvents).where(eq(xpEvents.userId, userId));
  if (streakDays === 0) return;

  const now = Date.now();
  const events = DEMO_TARGET_LANGUAGES.flatMap(({ code, xp }) =>
    Array.from({ length: streakDays }, (_, daysAgo) => {
      const share = Math.floor(xp / streakDays);
      const remainder = daysAgo === 0 ? xp - share * streakDays : 0;
      return {
        userId,
        languageCode: code,
        source: "lesson" as const,
        amount: share + remainder,
        referenceId: DEMO_XP_REFERENCE,
        createdAt: new Date(now - daysAgo * DAY_MS),
      };
    }),
  );
  await db.insert(xpEvents).values(events);
}

// streakDays 0 untuk akun tes e2e, agar Hari Beruntun bisa diuji dari nol.
export async function seedDemoLearner(
  userId: string,
  { streakDays = 0 }: { streakDays?: number } = {},
): Promise<void> {
  await db
    .update(profiles)
    .set({ ...DEMO_PROFILE, onboardedAt: new Date() })
    .where(eq(profiles.id, userId));
  await db.delete(userLanguages).where(eq(userLanguages.userId, userId));
  // Disisipkan satu per satu agar urutan created_at mengikuti urutan Bahasa Target.
  for (const { code, xp } of DEMO_TARGET_LANGUAGES) {
    await db
      .insert(userLanguages)
      .values({ userId, languageCode: code, role: "learning", xp });
    await joinLanguageGroup(userId, code);
  }
  await seedDemoProgress(userId);
  await seedDemoXpHistory(userId, streakDays);
}
