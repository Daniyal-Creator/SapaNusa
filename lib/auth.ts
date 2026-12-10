import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ApiError } from "@/lib/api-response";
import { SIGN_IN_PATH } from "@/lib/auth-paths";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export {
  GOOGLE_CALLBACK_PATH,
  GOOGLE_ERROR_PARAM,
  GOOGLE_ERROR_VALUE,
  LEARN_PATH,
  ONBOARDING_PATH,
  SIGN_IN_PATH,
} from "@/lib/auth-paths";

// ID pengguna yang sedang masuk, dari klaim JWT yang sudah diverifikasi; null bila belum masuk.
// cache() membuat satu render memverifikasi token sekali saja.
export const findCurrentUserId = cache(async (): Promise<string | null> => {
  // Verifikasi token membaca jam saat ini, jadi tidak boleh ikut prerender.
  await io();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.sub ?? null;
});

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
