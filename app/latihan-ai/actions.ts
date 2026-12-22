"use server";

import { requireCurrentUserId } from "@/lib/auth";
import { savePracticeSession } from "@/lib/db/ai-sessions";
import { finishedPracticeSessionSchema } from "@/lib/validators/tutor";

export type FinishPracticeSessionOutcome =
  { ok: true; xp: number } | { ok: false };

export async function finishPracticeSession(
  input: unknown,
): Promise<FinishPracticeSessionOutcome> {
  const parsed = finishedPracticeSessionSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const userId = await requireCurrentUserId();
  return { ok: true, xp: await savePracticeSession(userId, parsed.data) };
}
