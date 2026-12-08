"use server";

import { requireCurrentUserId } from "@/lib/auth";
import { saveOnboarding } from "@/lib/db/accounts";
import { onboardingSchema } from "@/lib/validators/onboarding";

export type CompleteOnboardingResult = { ok: true } | { ok: false };

export async function completeOnboarding(
  input: unknown,
): Promise<CompleteOnboardingResult> {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) return { ok: false };

  const userId = await requireCurrentUserId();
  try {
    await saveOnboarding(userId, parsed.data);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
