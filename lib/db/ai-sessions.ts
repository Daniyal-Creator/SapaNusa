import type { FinishedPracticeSession } from "@/lib/validators/tutor";
import { getAiPracticeXp } from "@/lib/xp";
import { db } from "./client";
import { awardXp } from "./progress";
import { aiSessions } from "./schema";

// Hasil sesi dan XP Latihan Bicara disimpan bersama; XP hanya bila cukup Tugas Bicara yang selesai.
export async function savePracticeSession(
  userId: string,
  { languageCode, method, topic, completedTasks }: FinishedPracticeSession,
): Promise<number> {
  const xp = getAiPracticeXp(completedTasks);

  await db.transaction(async (transaction) => {
    const [session] = await transaction
      .insert(aiSessions)
      .values({
        userId,
        languageCode,
        practiceMethod: method,
        topic,
        completedTasks,
      })
      .returning({ id: aiSessions.id });
    await awardXp(transaction, {
      userId,
      languageCode,
      source: "ai_practice",
      amount: xp,
      referenceId: session.id,
    });
  });
  return xp;
}
