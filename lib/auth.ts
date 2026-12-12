import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ApiError } from "@/lib/api-response";
import { SIGN_IN_PATH } from "@/lib/auth-paths";
import { hasGoogleSignInMethod } from "@/lib/sign-in-methods";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export {
  GOOGLE_CALLBACK_PATH,
  GOOGLE_ERROR_PARAM,
  GOOGLE_ERROR_VALUE,
  LEARN_PATH,
  ONBOARDING_PATH,
  SIGN_IN_PATH,
} from "@/lib/auth-paths";

// Klaim JWT pengguna yang sedang masuk, sudah diverifikasi; null bila belum masuk.
// cache() membuat satu render memverifikasi token sekali saja.
const findCurrentClaims = cache(async () => {
  // Verifikasi token membaca jam saat ini, jadi tidak boleh ikut prerender.
  await io();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims ?? null;
});

export async function findCurrentUserId(): Promise<string | null> {
  return (await findCurrentClaims())?.sub ?? null;
}

// Cara Masuk tercatat di klaim app_metadata, jadi tidak perlu memanggil Supabase lagi.
export async function currentUserHasGoogleSignInMethod(): Promise<boolean> {
  return hasGoogleSignInMethod((await findCurrentClaims())?.app_metadata);
}

export async function requireCurrentUserId(): Promise<string> {
  const userId = await findCurrentUserId();
  if (!userId) redirect(SIGN_IN_PATH);
  return userId;
}

// Untuk route API: pengguna yang belum masuk mendapat 401, bukan dialihkan.
export async function requireApiUserId(): Promise<string> {
  const userId = await findCurrentUserId();
  if (!userId) throw new ApiError("unauthorized");
  return userId;
}
