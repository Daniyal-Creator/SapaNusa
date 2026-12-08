"use server";

import { z } from "zod";
import { createAccount, signInWithPassword } from "@/lib/db/accounts";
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
};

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

function readValues(formData: FormData) {
  return {
    nickname: String(formData.get("nickname") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
}

export async function signIn(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const { password, ...values } = readValues(formData);
  const parsed = signInSchema.safeParse({ email: values.email, password });
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  const isSignedIn = await callAuthService(() =>
    signInWithPassword(parsed.data.email, parsed.data.password),
  );
  if (isSignedIn === null) return formError(UI_TEXT.auth.serviceError, values);
  if (!isSignedIn) return formError(UI_TEXT.auth.wrongCredentials, values);

  return { status: "success", fieldErrors: {}, values };
}

export async function signUp(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const { password, ...values } = readValues(formData);
  const parsed = signUpSchema.safeParse({ ...values, password });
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

  return { status: "success", fieldErrors: {}, values };
}
