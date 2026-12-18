import type { User } from "@supabase/supabase-js";
import { and, eq } from "drizzle-orm";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { GOOGLE_SIGN_IN_METHOD } from "@/lib/sign-in-methods";
import { readUserName } from "@/lib/user-name";
import { nicknameSchema, type SignUpInput } from "@/lib/validators/account";
import type { OnboardingInput } from "@/lib/validators/onboarding";
import { db } from "./client";
import { joinLanguageGroup } from "./language-groups";
import { profiles, userLanguages } from "./schema";

export type SignUpResult = { ok: true } | { ok: false; reason: "email-taken" };
export type SignInResult = { ok: true; nickname: string } | { ok: false };

const EMAIL_TAKEN_CODE = "user_already_exists";
const WRONG_CREDENTIALS_CODE = "invalid_credentials";
// Bahasa yang belum ada di daftar disimpan dengan namanya, diberi awalan agar tidak bentrok dengan kode ISO.
const OTHER_LANGUAGE_PREFIX = "lainnya:";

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
    provider: GOOGLE_SIGN_IN_METHOD,
    options: { redirectTo: callbackUrl },
  });
  if (error) throw error;
  return data.url;
}

// Menukar kode dari Google dengan sesi di cookie. Akun Google tidak punya nama panggilan,
// jadi profil yang namanya masih kosong diisi dengan nama depan dari Google bila memenuhi aturan nama panggilan.
// Nama yang tidak memenuhi dibiarkan kosong; onboarding meminta pengguna mengisinya.
export async function completeGoogleSignIn(code: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) throw error;
  const nickname = nicknameSchema.safeParse(
    readUserName(data.user.user_metadata),
  );
  if (!nickname.success) return;
  await db
    .update(profiles)
    .set({ nickname: nickname.data })
    .where(and(eq(profiles.id, data.user.id), eq(profiles.nickname, "")));
}

// Selama autoconfirm menyala, email terdaftar ditolak dengan user_already_exists. Bila autoconfirm dimatikan,
// Supabase menjawab dengan pengguna samaran tanpa identitas agar tidak membocorkan email terdaftar;
// itu juga berarti email sudah dipakai, bukan Akun baru.
function isDisguisedExistingUser(user: User | null): boolean {
  return user?.identities?.length === 0;
}

// Nama panggilan dikirim sebagai metadata; trigger database membuat baris profiles darinya.
export async function createAccount({
  nickname,
  email,
  password,
}: SignUpInput): Promise<SignUpResult> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { nickname } },
  });
  if (error?.code === EMAIL_TAKEN_CODE || isDisguisedExistingUser(data.user)) {
    return { ok: false, reason: "email-taken" };
  }
  if (error) throw error;
  return { ok: true };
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
    nickname,
  }: OnboardingInput,
): Promise<void> {
  await db.transaction(async (transaction) => {
    await transaction
      .update(profiles)
      .set({ province, regency, nickname, onboardedAt: new Date() })
      .where(eq(profiles.id, userId));
    const added = await transaction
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
      .onConflictDoNothing()
      .returning({ role: userLanguages.role });
    // Hanya Bahasa Target yang benar-benar baru memasukkan Akun ke Grup Bahasa-nya, agar Akun yang keluar tidak dimasukkan lagi.
    if (added.some(({ role }) => role === "learning")) {
      await joinLanguageGroup(userId, targetLanguage, transaction);
    }
  });
}
