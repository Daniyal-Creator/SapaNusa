import { NextResponse, type NextRequest } from "next/server";
import {
  GOOGLE_ERROR_PARAM,
  GOOGLE_ERROR_VALUE,
  ONBOARDING_PATH,
  SIGN_IN_PATH,
} from "@/lib/auth";
import { completeGoogleSignIn } from "@/lib/db/accounts";
import {
  LANGUAGE_QUERY_PARAM,
  withPreferredLanguage,
} from "@/lib/language-query";
import { findPreferredLanguage } from "@/lib/preferred-language";

// Google mengembalikan pengguna ke sini dengan kode sekali pakai. Onboarding mengalihkan
// pengguna lama ke /belajar, jadi akun baru dan lama sama-sama diarahkan ke sana.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const failureUrl = new URL(SIGN_IN_PATH, request.url);
  failureUrl.searchParams.set(GOOGLE_ERROR_PARAM, GOOGLE_ERROR_VALUE);
  if (!code) return NextResponse.redirect(failureUrl);

  try {
    await completeGoogleSignIn(code);
  } catch {
    return NextResponse.redirect(failureUrl);
  }
  const language = findPreferredLanguage(
    searchParams.get(LANGUAGE_QUERY_PARAM),
  );
  const nextPath = withPreferredLanguage(ONBOARDING_PATH, language?.code);
  return NextResponse.redirect(new URL(nextPath, request.url));
}
