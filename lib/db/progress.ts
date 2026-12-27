import { and, eq, sql } from "drizzle-orm";
import { cache } from "react";
import { requireCurrentUserId } from "@/lib/auth";
import type { LanguageCode } from "@/lib/languages";
import { getLessonReward, type LessonReward } from "@/lib/xp";
import { db } from "./client";
import { lessonProgress, userLanguages, xpEvents } from "./schema";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export type XpAward = typeof xpEvents.$inferInsert;

// Catatan XP dan jumlah XP Bahasa Target selalu berubah bersama dalam satu transaksi.
export async function awardXp(
  transaction: Transaction,
  award: XpAward,
): Promise<void> {
  if (award.amount === 0) return;
  await transaction.insert(xpEvents).values(award);
  await transaction
    .update(userLanguages)
    .set({ xp: sql`${userLanguages.xp} + ${award.amount}` })
    .where(
      and(
        eq(userLanguages.userId, award.userId),
        eq(userLanguages.languageCode, award.languageCode),
        eq(userLanguages.role, "learning"),
      ),
    );
}

// Satu query per permintaan untuk semua Pelajaran yang sudah lulus milik pengguna yang sedang masuk.
export const getCompletedLessonIds = cache(async (): Promise<Set<string>> =>
  getCompletedLessonIdsOf(await requireCurrentUserId()),
);

/** Pelajaran yang sudah lulus milik Akun mana pun, misalnya untuk Profil Publik. */
export async function getCompletedLessonIdsOf(
  userId: string,
): Promise<Set<string>> {
  const rows = await db
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, userId));
  return new Set(rows.map(({ lessonId }) => lessonId));
}

type LessonAttemptRecord = {
  lessonId: string;
  languageCode: LanguageCode;
  isUnitTest: boolean;
  correctCount: number;
  questionCount: number;
};

export async function recordLessonAttempt(
  userId: string,
  { lessonId, languageCode, isUnitTest, ...score }: LessonAttemptRecord,
): Promise<LessonReward> {
  return db.transaction(async (transaction) => {
    const [previous] = await transaction
      .select({ lessonId: lessonProgress.lessonId })
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, userId),
          eq(lessonProgress.lessonId, lessonId),
        ),
      );
    const reward = getLessonReward({
      ...score,
      isUnitTest,
      wasCompleted: Boolean(previous),
    });

    if (reward.isPassed) {
      await transaction
        .insert(lessonProgress)
        .values({
          userId,
          lessonId,
          bestScore: score.correctCount,
          questionCount: score.questionCount,
        })
        .onConflictDoUpdate({
          target: [lessonProgress.userId, lessonProgress.lessonId],
          set: {
            bestScore: sql`greatest(${lessonProgress.bestScore}, excluded.best_score)`,
          },
        });
    }
    await awardXp(transaction, {
      userId,
      languageCode,
      source: "lesson",
      amount: reward.xp.total,
      referenceId: lessonId,
    });
    return reward;
  });
}
