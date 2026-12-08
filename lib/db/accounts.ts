import { eq } from "drizzle-orm";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { SignUpInput } from "@/lib/validators/account";
import type { OnboardingInput } from "@/lib/validators/onboarding";
import { db } from "./client";
import { profiles, userLanguages } from "./schema";

export type SignUpResult = { ok: true } | { ok: false; reason: "email-taken" };

const EMAIL_TAKEN_CODE = "user_already_exists";
const WRONG_CREDENTIALS_CODE = "invalid_credentials";

// Supabase Auth menyimpan sesi di cookie. False bila email atau kata sandi salah; kegagalan layanan dilempar.
export async function signInWithPassword(
  email: string,
  password: string,
): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (!error) return true;
  if (error.code === WRONG_CREDENTIALS_CODE) return false;
  throw error;
}

// Nama panggilan dikirim sebagai metadata; trigger database membuat baris profiles darinya.
export async function createAccount({
  nickname,
  email,
  password,
}: SignUpInput): Promise<SignUpResult> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { nickname } },
  });
  if (!error) return { ok: true };
  if (error.code === EMAIL_TAKEN_CODE) {
    return { ok: false, reason: "email-taken" };
  }
  throw error;
}

// Hanya sesi perangkat ini yang ditutup, sesuai tombol Keluar di Profil.
export async function signOutCurrentUser(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw error;
}

// Asal daerah, Bahasa Dikuasai, dan Bahasa Target disimpan bersamaan agar onboarding tidak setengah jadi.
export async function saveOnboarding(
  userId: string,
  { province, regency, spokenLanguages, targetLanguage }: OnboardingInput,
): Promise<void> {
  await db.transaction(async (transaction) => {
    await transaction
      .update(profiles)
      .set({ province, regency, onboardedAt: new Date() })
      .where(eq(profiles.id, userId));
    await transaction
      .insert(userLanguages)
      .values([
        ...spokenLanguages.map(({ code, fluency }) => ({
          userId,
          languageCode: code,
          role: "known" as const,
          fluency,
        })),
        { userId, languageCode: targetLanguage, role: "learning" as const },
      ])
      .onConflictDoNothing();
  });
}
