"use server";

import {
  currentUserHasGoogleSignInMethod,
  requireCurrentUserId,
} from "@/lib/auth";
import { saveOnboarding } from "@/lib/db/accounts";
import { isCurrentUserOnboarded } from "@/lib/db/learning";
import { onboardingSchema } from "@/lib/validators/onboarding";

export type CompleteOnboardingResult = { ok: true } | { ok: false };

export async function completeOnboarding(
  input: unknown,
): Promise<CompleteOnboardingResult> {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) return { ok: false };

  const userId = await requireCurrentUserId();
  // Onboarding hanya sekali; mengulanginya tidak boleh menimpa profil yang sudah jadi.
  if (await isCurrentUserOnboarded()) return { ok: false };
  // Nama panggilan pengguna email sudah diisi saat daftar dan tidak diubah lewat onboarding.
  const canChangeNickname = await currentUserHasGoogleSignInMethod();
  if (parsed.data.nickname !== undefined && !canChangeNickname) {
    return { ok: false };
  }

  try {
    await saveOnboarding(userId, parsed.data);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
