import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  DEMO_DUEL_PATH,
  GOOGLE_CALLBACK_PATH,
  HOME_PATH,
  LEARN_PATH,
  PRIVACY_PATH,
  SIGN_IN_PATH,
  SIGN_UP_PATH,
} from "@/lib/auth-paths";
import { readEnv } from "@/lib/env";
import {
  findRoomPath,
  ROOM_RETURN_COOKIE,
  ROOM_RETURN_MAX_AGE_SECONDS,
} from "@/lib/game/room";
import {
  INVITE_PATH,
  INVITE_TRAIL_COOKIE,
  INVITE_TRAIL_MAX_AGE_SECONDS,
  inviteTrailFromPath,
  serializeInviteTrail,
} from "@/lib/invitation";

const PUBLIC_PATHS = new Set([
  HOME_PATH,
  SIGN_IN_PATH,
  GOOGLE_CALLBACK_PATH,
  SIGN_UP_PATH,
  DEMO_DUEL_PATH,
  PRIVACY_PATH,
  "/katalog",
]);

// Halaman Undangan dibuka tamu yang belum punya Akun.
function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.has(pathname) || pathname.startsWith(`${INVITE_PATH}/`);
}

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

  if (!isSignedIn) {
    rememberGuestLinks(pathname, response);
    if (!isPublicPath(pathname)) {
      return redirectTo(SIGN_IN_PATH, request, response);
    }
    return response;
  }
  return followRoomReturnPath(pathname, request, response);
}

const GUEST_COOKIE_OPTIONS = { httpOnly: true, sameSite: "lax" } as const;

// Cookie hanya bisa ditulis di sini atau di Server Function, bukan saat halaman dirender.
function rememberGuestLinks(pathname: string, response: NextResponse) {
  const inviteTrail = inviteTrailFromPath(pathname, Date.now());
  if (inviteTrail) {
    response.cookies.set(
      INVITE_TRAIL_COOKIE,
      serializeInviteTrail(inviteTrail),
      {
        ...GUEST_COOKIE_OPTIONS,
        maxAge: INVITE_TRAIL_MAX_AGE_SECONDS,
      },
    );
  }
  const roomPath = findRoomPath(pathname);
  if (roomPath) {
    response.cookies.set(ROOM_RETURN_COOKIE, roomPath, {
      ...GUEST_COOKIE_OPTIONS,
      maxAge: ROOM_RETURN_MAX_AGE_SECONDS,
    });
  }
}

// Setiap Akun yang selesai masuk berakhir di /belajar, jadi di situ tamu Tautan Room dikembalikan ke Room-nya.
function followRoomReturnPath(
  pathname: string,
  request: NextRequest,
  response: NextResponse,
) {
  const returnPath = findRoomPath(
    request.cookies.get(ROOM_RETURN_COOKIE)?.value,
  );
  if (!returnPath) return response;
  if (pathname === LEARN_PATH) {
    const redirect = redirectTo(returnPath, request, response);
    redirect.cookies.delete(ROOM_RETURN_COOKIE);
    return redirect;
  }
  if (pathname === returnPath) response.cookies.delete(ROOM_RETURN_COOKIE);
  return response;
}

export const config = {
  // Route API menjawab 401 sendiri; aset statis tidak butuh sesi.
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp|json|mp3|mp4|webm)$).*)",
  ],
};
