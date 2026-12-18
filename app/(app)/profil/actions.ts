"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signOutCurrentUser } from "@/lib/db/accounts";
import { getLearner } from "@/lib/db/learning";
import { updatePreferences } from "@/lib/db/profile";
import {
  chooseAvatarExpression,
  removeProfilePhoto,
  replaceProfilePhoto,
} from "@/lib/db/profile-photo";
import { addTargetLanguage } from "@/lib/db/target-languages";
import { languageCodeSchema } from "@/lib/languages";
import { LEADERBOARD_PATH } from "@/lib/leaderboard";
import { nusaExpressionSchema } from "@/lib/nusa-avatar";
import { PROFILE_PATH } from "@/lib/profile-tabs";
import { preferencesPatchSchema } from "@/lib/validators/preferences";
import {
  PHOTO_FIELD,
  uploadedPhotoSchema,
} from "@/lib/validators/profile-photo";

export async function savePreferences(patch: unknown): Promise<boolean> {
  const parsed = preferencesPatchSchema.safeParse(patch);
  if (!parsed.success) return false;
  const learner = await getLearner();
  await updatePreferences(learner.id, parsed.data);
  return true;
}

type PhotoResult = { ok: boolean };

async function runPhotoChange(
  change: () => Promise<void>,
): Promise<PhotoResult> {
  try {
    await change();
  } catch {
    return { ok: false };
  }
  revalidatePath(PROFILE_PATH);
  revalidatePath(LEADERBOARD_PATH);
  return { ok: true };
}

export async function uploadProfilePhoto(
  formData: FormData,
): Promise<PhotoResult> {
  const parsed = uploadedPhotoSchema.safeParse(formData.get(PHOTO_FIELD));
  if (!parsed.success) return { ok: false };
  const learner = await getLearner();
  return runPhotoChange(() => replaceProfilePhoto(learner.id, parsed.data));
}

export async function deleteProfilePhoto(): Promise<PhotoResult> {
  const learner = await getLearner();
  return runPhotoChange(() => removeProfilePhoto(learner.id));
}

export async function saveAvatarExpression(
  expression: unknown,
): Promise<PhotoResult> {
  const parsed = nusaExpressionSchema.safeParse(expression);
  if (!parsed.success) return { ok: false };
  const learner = await getLearner();
  return runPhotoChange(() => chooseAvatarExpression(learner.id, parsed.data));
}

export async function signOut() {
  await signOutCurrentUser();
  redirect("/");
}

const APP_ROOT_PATH = "/";

export type AddTargetLanguageResult = { ok: true } | { ok: false };

// Hanya bahasa Materi Lengkap yang belum dimiliki yang boleh ditambahkan, apa pun yang dikirim perangkat.
export async function addTargetLanguageFromMap(
  languageCode: unknown,
): Promise<AddTargetLanguageResult> {
  const parsed = languageCodeSchema.safeParse(languageCode);
  if (!parsed.success) return { ok: false };
  const learner = await getLearner();
  try {
    const isAdded = await addTargetLanguage(learner.id, parsed.data);
    if (!isAdded) return { ok: false };
  } catch {
    return { ok: false };
  }
  // Sidebar di layout aplikasi ikut menampilkan Bahasa Target, jadi seluruh layout disegarkan.
  revalidatePath(APP_ROOT_PATH, "layout");
  return { ok: true };
}
