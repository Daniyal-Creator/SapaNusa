"use server";

import { cookies } from "next/headers";
import {
  currentUserHasGoogleSignInMethod,
  requireCurrentUserId,
} from "@/lib/auth";
import { saveOnboarding } from "@/lib/db/accounts";
import { recordInvitation } from "@/lib/db/invitations";
import { isCurrentUserOnboarded } from "@/lib/db/learning";
import { INVITE_TRAIL_COOKIE, readInviteTrail } from "@/lib/invitation";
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
  } catch {
    return { ok: false };
  }
  await recordInviterOf(userId);
  return { ok: true };
}

// Onboarding sudah tersimpan, jadi kegagalan mencatat Pengundang tidak boleh membatalkannya.
// Cookie jejak tidak dihapus: menghapusnya di Server Action merender ulang onboarding sebelum layar sukses tampil,
// dan jejak hanya dibaca sekali per Akun lalu kedaluwarsa sendiri.
async function recordInviterOf(userId: string) {
  const trail = readInviteTrail(
    (await cookies()).get(INVITE_TRAIL_COOKIE)?.value,
    Date.now(),
  );
  if (!trail) return;
  try {
    await recordInvitation(userId, trail);
  } catch {
    // Akun tetap jadi; hanya ajakan ini yang tidak terhitung.
  }
}
