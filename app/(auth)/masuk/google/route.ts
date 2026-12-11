import { NextResponse, type NextRequest } from "next/server";
import {
  GOOGLE_ERROR_PARAM,
  GOOGLE_ERROR_VALUE,
  ONBOARDING_PATH,
  SIGN_IN_PATH,
} from "@/lib/auth";
import { completeGoogleSignIn } from "@/lib/db/accounts";
import { readGoogleCallback } from "@/lib/google-callback";

function redirectToSignIn(request: NextRequest, withError: boolean) {
  const url = new URL(SIGN_IN_PATH, request.url);
  if (withError) url.searchParams.set(GOOGLE_ERROR_PARAM, GOOGLE_ERROR_VALUE);
  return NextResponse.redirect(url);
}

// Google mengembalikan pengguna ke sini lewat Supabase. Onboarding mengalihkan
// pengguna lama ke /belajar, jadi Akun baru dan lama sama-sama diarahkan ke sana.
// Pengguna yang membatalkan kembali ke /masuk tanpa pesan, karena itu bukan kegagalan.
export async function GET(request: NextRequest) {
  const callback = readGoogleCallback(request.nextUrl.searchParams);
  if (callback.kind === "cancelled") return redirectToSignIn(request, false);
  if (callback.kind === "failed") return redirectToSignIn(request, true);

  try {
    await completeGoogleSignIn(callback.code);
  } catch {
    return redirectToSignIn(request, true);
  }
  return NextResponse.redirect(new URL(ONBOARDING_PATH, request.url));
}
