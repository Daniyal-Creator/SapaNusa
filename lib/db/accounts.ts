import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { SignUpInput } from "@/lib/validators/account";
import type { OnboardingInput } from "@/lib/validators/onboarding";
import { db } from "./client";
import { profiles, userLanguages } from "./schema";

export type SignUpResult = { ok: true } | { ok: false; reason: "email-taken" };
export type SignInResult = { ok: true; nickname: string } | { ok: false };

const EMAIL_TAKEN_CODE = "user_already_exists";
const WRONG_CREDENTIALS_CODE = "invalid_credentials";
const GOOGLE_PROVIDER = "google";
// Bahasa yang belum ada di daftar disimpan dengan namanya, diberi awalan agar tidak bentrok dengan kode ISO.
const OTHER_LANGUAGE_PREFIX = "lainnya:";

// Metadata pengguna dari Supabase bertipe bebas, jadi nama panggilan dibaca lewat Zod.
const userNameSchema = z.object({
  nickname: z.string().min(1).optional(),
  given_name: z.string().min(1).optional(),
  full_name: z.string().min(1).optional(),
});

function readUserName(metadata: unknown): string {
  const parsed = userNameSchema.safeParse(metadata);
  if (!parsed.success) return "";
  const { nickname, given_name, full_name } = parsed.data;
  return nickname ?? given_name ?? full_name?.split(" ")[0] ?? "";
}

// Supabase Auth menyimpan sesi di cookie. ok false bila email atau kata sandi salah; kegagalan layanan dilempar.
export async function signInWithPassword(
  email: string,
  password: string,
): Promise<SignInResult> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (!error) {
    return { ok: true, nickname: readUserName(data.user.user_metadata) };
  }
  if (error.code === WRONG_CREDENTIALS_CODE) return { ok: false };
  throw error;
}

// Alamat halaman persetujuan Google; Supabase mengembalikan pengguna ke callbackUrl dengan kode sekali pakai.
export async function createGoogleSignInUrl(
  callbackUrl: string,
): Promise<string> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: GOOGLE_PROVIDER,
    options: { redirectTo: callbackUrl },
  });
  if (error) throw error;
  return data.url;
}

// Menukar kode dari Google dengan sesi di cookie. Akun Google tidak punya nama panggilan,
// jadi profil yang namanya masih kosong diisi dengan nama depan dari Google.
export async function completeGoogleSignIn(code: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) throw error;
  const nickname = readUserName(data.user.user_metadata);
  if (!nickname) return;
  await db
    .update(profiles)
    .set({ nickname })
    .where(and(eq(profiles.id, data.user.id), eq(profiles.nickname, "")));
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
  {
    province,
    regency,
    spokenLanguages,
    otherLanguages,
    targetLanguage,
  }: OnboardingInput,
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
        ...otherLanguages.map(({ name, fluency }) => ({
          userId,
          languageCode: `${OTHER_LANGUAGE_PREFIX}${name}`,
          role: "known" as const,
          fluency,
        })),
        { userId, languageCode: targetLanguage, role: "learning" as const },
      ])
      .onConflictDoNothing();
  });
}
