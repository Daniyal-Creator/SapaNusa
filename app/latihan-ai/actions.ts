"use server";

import { requireCurrentUserId } from "@/lib/auth";
import { saveTutorSession } from "@/lib/db/ai-sessions";
import { finishedTutorSessionSchema } from "@/lib/validators/tutor";

export type FinishTutorSessionOutcome =
  { ok: true; xp: number } | { ok: false };

export async function finishTutorSession(
  input: unknown,
): Promise<FinishTutorSessionOutcome> {
  const parsed = finishedTutorSessionSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const userId = await requireCurrentUserId();
  return { ok: true, xp: await saveTutorSession(userId, parsed.data) };
}
