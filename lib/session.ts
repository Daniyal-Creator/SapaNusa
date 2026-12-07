// Tanpa impor agar bisa dipakai next.config.ts untuk mengalihkan pengguna yang sudah masuk dari beranda.
export const SESSION_COOKIE = "sapanusa-sesi";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

// shortcut: cookie sesi simulasi hanya berisi email tanpa tanda tangan; ganti dengan sesi Supabase Auth.
export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS,
} as const;
