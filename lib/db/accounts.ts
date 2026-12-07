import type { SignUpInput } from "@/lib/validators/account";
import type { OnboardingInput } from "@/lib/validators/onboarding";
import { DEMO_ACCOUNT } from "./fixtures";

export type SignUpResult = { ok: true } | { ok: false; reason: "email-taken" };

// shortcut: hanya akun demo yang dikenali dan kata sandi dibandingkan apa adanya; ganti dengan Supabase Auth.
export async function verifyCredentials(
  email: string,
  password: string,
): Promise<boolean> {
  return email === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password;
}

// shortcut: akun baru tidak disimpan; ganti dengan Supabase Auth dan baris baru di tabel profiles.
export async function createAccount({
  email,
}: SignUpInput): Promise<SignUpResult> {
  return email === DEMO_ACCOUNT.email
    ? { ok: false, reason: "email-taken" }
    : { ok: true };
}

// shortcut: hasil onboarding belum disimpan; ganti dengan update profiles dan user_languages lewat Drizzle.
export async function saveOnboarding(input: OnboardingInput): Promise<void> {
  void input;
}
