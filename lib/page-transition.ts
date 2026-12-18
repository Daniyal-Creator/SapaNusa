import {
  DEMO_DUEL_PATH,
  HOME_PATH,
  LEARN_PATH,
  ONBOARDING_PATH,
  PRIVACY_PATH,
  SIGN_IN_PATH,
  SIGN_UP_PATH,
} from "@/lib/auth-paths";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.pageTransition;

// Loading Nusa membaca baru dipasang di landing, demo Adu Kosakata, Kebijakan Privasi, dan alur daftar
// (masuk, daftar, onboarding).
// Dashboard dan game punya loading sendiri, jadi tidak ikut.
const LOADER_SOURCE_PATHS: readonly string[] = [
  HOME_PATH,
  DEMO_DUEL_PATH,
  SIGN_IN_PATH,
  SIGN_UP_PATH,
  ONBOARDING_PATH,
  PRIVACY_PATH,
];

// Urutan penting: beranda dicek paling akhir karena "/" hanya cocok persis.
const DESTINATION_NAMES: ReadonlyArray<{ path: string; name: string }> = [
  { path: SIGN_IN_PATH, name: UI_TEXT.auth.signInTab },
  { path: SIGN_UP_PATH, name: UI_TEXT.auth.signUpTab },
  { path: ONBOARDING_PATH, name: UI_TEXT.onboarding.pageTitle },
  { path: LEARN_PATH, name: UI_TEXT.nav.learn },
  { path: DEMO_DUEL_PATH, name: UI_TEXT.demoDuel.pageTitle },
  { path: PRIVACY_PATH, name: UI_TEXT.privacy.pageTitle },
];

const PRIMARY_MOUSE_BUTTON = 0;
const SAME_TAB_TARGET = "_self";

function getPathname(href: string): string {
  const [pathname] = href.split(/[?#]/);
  return pathname || HOME_PATH;
}

function isWithinPath(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function isLoaderSourcePath(pathname: string): boolean {
  return LOADER_SOURCE_PATHS.includes(pathname);
}

/** Nama halaman tujuan untuk bubble Nusa; alamat yang tidak dikenal disebut "halaman berikutnya". */
export function findDestinationName(href: string): string {
  const pathname = getPathname(href);
  if (pathname === HOME_PATH) return text.pageNames.home;
  const destination = DESTINATION_NAMES.find(({ path }) =>
    isWithinPath(pathname, path),
  );
  return destination?.name ?? text.pageNames.next;
}

export type LinkClick = {
  /** Alamat lengkap dari anchor.href. */
  href: string;
  target: string;
  hasDownload: boolean;
  button: number;
  hasModifierKey: boolean;
};

/**
 * Alamat tujuan bila klik tautan ini berpindah halaman di tab yang sama dari halaman landing atau daftar.
 * null untuk klik yang membuka tab baru, mengunduh, pindah situs, atau hanya lompat ke bagian di halaman yang sama.
 */
export function findLoaderDestination(
  click: LinkClick,
  currentUrl: URL,
): string | null {
  if (!isLoaderSourcePath(currentUrl.pathname)) return null;
  if (click.button !== PRIMARY_MOUSE_BUTTON || click.hasModifierKey) {
    return null;
  }
  if (click.hasDownload) return null;
  if (click.target && click.target !== SAME_TAB_TARGET) return null;

  const destination = new URL(click.href, currentUrl);
  if (destination.origin !== currentUrl.origin) return null;
  if (destination.pathname === currentUrl.pathname) return null;
  return `${destination.pathname}${destination.search}`;
}
