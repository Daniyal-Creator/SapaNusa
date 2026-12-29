"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { GOOGLE_CALLBACK_PATH } from "@/lib/auth";
import {
  createAccount,
  createGoogleSignInUrl,
  signInWithPassword,
} from "@/lib/db/accounts";
import {
  LANGUAGE_QUERY_PARAM,
  withPreferredLanguage,
} from "@/lib/language-query";
import { findPreferredLanguage } from "@/lib/preferred-language";
import { UI_TEXT } from "@/lib/ui-text";
import {
  signInSchema,
  signUpSchema,
  type AccountField,
} from "@/lib/validators/account";

export type AccountFormState = {
  status: "idle" | "error" | "success";
  fieldErrors: Partial<Record<AccountField, string[]>>;
  formError?: string;
  // Dikembalikan agar isian tidak hilang saat React mengosongkan form setelah aksi.
  values: { nickname: string; email: string };
  // Nama untuk sapaan di layar sukses; bisa kosong bila akun belum punya nama panggilan.
  greetingName?: string;
};

export type GoogleSignInState = { status: "idle" | "error" };

type FormValues = AccountFormState["values"];

function formError(message: string, values: FormValues): AccountFormState {
  return { status: "error", fieldErrors: {}, formError: message, values };
}

// Kegagalan Supabase Auth ditampilkan sebagai pesan, bukan halaman error.
async function callAuthService<T>(call: () => Promise<T>): Promise<T | null> {
  try {
    return await call();
  } catch {
    return null;
  }
}

function readText(formData: FormData, field: string) {
  return String(formData.get(field) ?? "");
}

// Kata sandi sengaja tidak ikut dikembalikan ke form, jadi dibaca terpisah dari isian lain.
function readValues(formData: FormData): FormValues {
  return {
    nickname: readText(formData, "nickname"),
    email: readText(formData, "email"),
  };
}

export async function signIn(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const values = readValues(formData);
  const parsed = signInSchema.safeParse({
    email: values.email,
    password: readText(formData, "password"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  const result = await callAuthService(() =>
    signInWithPassword(parsed.data.email, parsed.data.password),
  );
  if (result === null) return formError(UI_TEXT.auth.serviceError, values);
  if (!result.ok) return formError(UI_TEXT.auth.wrongCredentials, values);

  return {
    status: "success",
    fieldErrors: {},
    values,
    greetingName: result.nickname,
  };
}

export async function signUp(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const values = readValues(formData);
  const parsed = signUpSchema.safeParse({
    ...values,
    password: readText(formData, "password"),
    confirmPassword: readText(formData, "confirmPassword"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  const result = await callAuthService(() => createAccount(parsed.data));
  if (result === null) return formError(UI_TEXT.auth.serviceError, values);
  if (!result.ok) {
    return {
      status: "error",
      fieldErrors: { email: [UI_TEXT.auth.emailTaken] },
      values,
    };
  }

  return {
    status: "success",
    fieldErrors: {},
    values,
    greetingName: parsed.data.nickname,
  };
}

// Alamat kembali dibangun dari origin permintaan agar sama di localhost dan Vercel.
// Bahasa pilihan dari peta landing ikut di alamat kembali supaya sampai ke onboarding.
export async function startGoogleSignIn(
  _previous: GoogleSignInState,
  formData: FormData,
): Promise<GoogleSignInState> {
  const origin = (await headers()).get("origin");
  if (!origin) return { status: "error" };

  const language = findPreferredLanguage(formData.get(LANGUAGE_QUERY_PARAM));
  const callbackPath = withPreferredLanguage(
    GOOGLE_CALLBACK_PATH,
    language?.code,
  );
  const url = await callAuthService(() =>
    createGoogleSignInUrl(`${origin}${callbackPath}`),
  );
  if (url === null) return { status: "error" };
  redirect(url);
}
