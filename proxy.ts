import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { GOOGLE_CALLBACK_PATH, LEARN_PATH, SIGN_IN_PATH } from "@/lib/auth";
import { readEnv } from "@/lib/env";

const HOME_PATH = "/";
const PUBLIC_PATHS = new Set([
  HOME_PATH,
  SIGN_IN_PATH,
  GOOGLE_CALLBACK_PATH,
  "/daftar",
  "/katalog",
]);

function redirectTo(path: string, request: NextRequest, from: NextResponse) {
  const response = NextResponse.redirect(new URL(path, request.url));
  // Cookie sesi yang baru diperbarui harus ikut agar browser dan server tetap sinkron.
  from.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
  return response;
}

// Memperbarui token Supabase di setiap permintaan, lalu menjaga halaman yang butuh akun.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    readEnv("NEXT_PUBLIC_SUPABASE_URL"),
    readEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims.sub);
  const { pathname } = request.nextUrl;

  if (isSignedIn && pathname === HOME_PATH) {
    return redirectTo(LEARN_PATH, request, response);
  }
  if (!isSignedIn && !PUBLIC_PATHS.has(pathname)) {
    return redirectTo(SIGN_IN_PATH, request, response);
  }
  return response;
}

export const config = {
  // Route API menjawab 401 sendiri; aset statis tidak butuh sesi.
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp|json|mp3)$).*)",
  ],
};
