"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { createAccount, verifyCredentials } from "@/lib/db/accounts";
import { SESSION_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/session";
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

function readValues(formData: FormData) {
  return {
    nickname: String(formData.get("nickname") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
}

async function startSession(email: string) {
  (await cookies()).set(SESSION_COOKIE, email, SESSION_COOKIE_OPTIONS);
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

  if (!(await verifyCredentials(parsed.data.email, parsed.data.password))) {
    return {
      status: "error",
      fieldErrors: {},
      formError: UI_TEXT.auth.wrongCredentials,
      values,
    };
  }

  await startSession(parsed.data.email);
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

  const result = await createAccount(parsed.data);
  if (!result.ok) {
    return {
      status: "error",
      fieldErrors: { email: [UI_TEXT.auth.emailTaken] },
      values,
    };
  }

  await startSession(parsed.data.email);
  return { status: "success", fieldErrors: {}, values };
}
