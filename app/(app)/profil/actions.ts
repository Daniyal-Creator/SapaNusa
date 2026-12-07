"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getLearner } from "@/lib/db/learning";
import { updatePreferences } from "@/lib/db/profile";
import { SESSION_COOKIE } from "@/lib/session";
import { preferencesPatchSchema } from "@/lib/validators/preferences";

export async function savePreferences(patch: unknown): Promise<boolean> {
  const parsed = preferencesPatchSchema.safeParse(patch);
  if (!parsed.success) return false;
  const learner = await getLearner();
  await updatePreferences(learner.id, parsed.data);
  return true;
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
