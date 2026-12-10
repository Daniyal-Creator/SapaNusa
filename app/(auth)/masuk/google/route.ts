import { NextResponse, type NextRequest } from "next/server";
import {
  GOOGLE_ERROR_PARAM,
  GOOGLE_ERROR_VALUE,
  ONBOARDING_PATH,
  SIGN_IN_PATH,
} from "@/lib/auth";
import { completeGoogleSignIn } from "@/lib/db/accounts";

// Google mengembalikan pengguna ke sini dengan kode sekali pakai. Onboarding mengalihkan
// pengguna lama ke /belajar, jadi akun baru dan lama sama-sama diarahkan ke sana.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const failureUrl = new URL(SIGN_IN_PATH, request.url);
  failureUrl.searchParams.set(GOOGLE_ERROR_PARAM, GOOGLE_ERROR_VALUE);
  if (!code) return NextResponse.redirect(failureUrl);

  try {
    await completeGoogleSignIn(code);
  } catch {
    return NextResponse.redirect(failureUrl);
  }
  return NextResponse.redirect(new URL(ONBOARDING_PATH, request.url));
}
