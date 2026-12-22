import {
  DEMO_DUEL_PATH,
  HOME_PATH,
  LEARN_PATH,
  ONBOARDING_PATH,
  PRIVACY_PATH,
  SIGN_IN_PATH,
  SIGN_UP_PATH,
} from "@/lib/auth-paths";
import { FRIENDS_PATH } from "@/lib/friendship";
import { LEADERBOARD_PATH } from "@/lib/leaderboard";
import { PROFILE_PATH } from "@/lib/profile-tabs";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.pageTransition;

const PLAY_PATH = "/main";
const DUEL_ROOM_PATH = "/main/adu-kosakata";
const ROLEPLAY_PATH = "/main/ruang-peran";
const AI_PRACTICE_PATH = "/latihan-ai";

const GUEST_LOADER_DELAY_MS = 300;
// Pelajar sering berpindah halaman di dashboard, jadi Nusa baru muncul bila loading-nya benar-benar lama.
const LEARNER_LOADER_DELAY_MS = 1_000;

// Halaman tamu dan alur daftar; halaman selain ini adalah halaman pelajar.
const GUEST_PATHS: readonly string[] = [
  HOME_PATH,
  DEMO_DUEL_PATH,
  SIGN_IN_PATH,
  SIGN_UP_PATH,
  ONBOARDING_PATH,
  PRIVACY_PATH,
];

// Alamat yang lebih panjang ditulis lebih dulu, karena /main/teman juga berada di bawah /main.
const DESTINATION_NAMES: ReadonlyArray<{ path: string; name: string }> = [
  { path: SIGN_IN_PATH, name: UI_TEXT.auth.signInTab },
  { path: SIGN_UP_PATH, name: UI_TEXT.auth.signUpTab },
  { path: ONBOARDING_PATH, name: UI_TEXT.onboarding.pageTitle },
  { path: LEARN_PATH, name: UI_TEXT.nav.learn },
  { path: FRIENDS_PATH, name: UI_TEXT.nav.friends },
  { path: DUEL_ROOM_PATH, name: UI_TEXT.play.duel.title },
  { path: ROLEPLAY_PATH, name: UI_TEXT.play.roleplay.title },
  { path: PLAY_PATH, name: UI_TEXT.nav.play },
  { path: LEADERBOARD_PATH, name: UI_TEXT.nav.leaderboard },
  { path: PROFILE_PATH, name: UI_TEXT.nav.profile },
  { path: AI_PRACTICE_PATH, name: UI_TEXT.play.aiPractice.title },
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

/** Jeda sebelum loading tampil, dihitung dari halaman tempat perpindahan dimulai. */
export function getLoaderDelayMs(fromPathname: string): number {
  return GUEST_PATHS.includes(fromPathname)
    ? GUEST_LOADER_DELAY_MS
    : LEARNER_LOADER_DELAY_MS;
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
 * Alamat tujuan bila klik tautan ini berpindah halaman di tab yang sama.
 * null untuk klik yang membuka tab baru, mengunduh, pindah situs, atau hanya lompat ke bagian di halaman yang sama.
 */
export function findLoaderDestination(
  click: LinkClick,
  currentUrl: URL,
): string | null {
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
