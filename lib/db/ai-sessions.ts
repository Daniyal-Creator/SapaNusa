import type { LanguageCode } from "@/lib/languages";
import type { TutorMode } from "@/lib/tutor/modes";
import type { TutorTurn } from "@/lib/validators/tutor";
import { getAiPracticeXp } from "@/lib/xp";
import { db } from "./client";
import { awardXp } from "./progress";
import { aiSessions } from "./schema";

type FinishedTutorSession = {
  languageCode: LanguageCode;
  mode: TutorMode;
  turns: TutorTurn[];
};

// Sesi dan XP Latihan AI disimpan bersama; XP hanya bila pelajar benar-benar berbicara.
export async function saveTutorSession(
  userId: string,
  { languageCode, mode, turns }: FinishedTutorSession,
): Promise<number> {
  const learnerTurnCount = turns.filter(
    ({ role }) => role === "learner",
  ).length;
  const xp = getAiPracticeXp(learnerTurnCount);

  await db.transaction(async (transaction) => {
    const [session] = await transaction
      .insert(aiSessions)
      .values({ userId, languageCode, mode, turns })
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
