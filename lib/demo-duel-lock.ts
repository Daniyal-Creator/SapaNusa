// Demo Adu Kosakata hanya boleh dimainkan sekali selama browser masih terbuka.
// Cookie tanpa masa berlaku adalah cookie sesi: browser menghapusnya saat ditutup.
export const DEMO_PLAYED_COOKIE = "sapanusa-demo-played";
const DEMO_PLAYED_VALUE = "1";

export function buildDemoPlayedCookie(): string {
  return `${DEMO_PLAYED_COOKIE}=${DEMO_PLAYED_VALUE}; Path=/; SameSite=Lax`;
}

export function rememberDemoPlayed(): void {
  document.cookie = buildDemoPlayedCookie();
}
