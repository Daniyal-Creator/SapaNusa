import { findDestinationName, getLoaderDelayMs } from "@/lib/page-transition";

type NavigationLoader = {
  destinationName: string;
  /** Halaman saat loading dimulai; loading selesai begitu alamat berganti dari sini. */
  fromPathname: string;
};

export type PageTransitionSnapshot = {
  /** Loading dari klik tautan, tombol, atau router.push sebelum halaman berganti. */
  navigation: NavigationLoader | null;
  /** Loading dari loading.tsx saat halaman tujuan masih disiapkan server. */
  routeLoadingName: string | null;
  /** Dikunci saat loading dimulai, supaya hitungannya tidak terulang ketika halaman berganti di tengah jalan. */
  delayMs: number;
};

const IDLE_SNAPSHOT: PageTransitionSnapshot = {
  navigation: null,
  routeLoadingName: null,
  delayMs: 0,
};

let snapshot = IDLE_SNAPSHOT;
const listeners = new Set<() => void>();

function updateSnapshot(changes: Partial<PageTransitionSnapshot>) {
  snapshot = { ...snapshot, ...changes };
  listeners.forEach((listener) => listener());
}

function getActiveDelayMs(): number {
  const isLoading = snapshot.navigation ?? snapshot.routeLoadingName;
  return isLoading
    ? snapshot.delayMs
    : getLoaderDelayMs(window.location.pathname);
}

export function subscribeToPageTransition(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPageTransitionSnapshot() {
  return snapshot;
}

export function getIdlePageTransitionSnapshot() {
  return IDLE_SNAPSHOT;
}

export function showNavigationLoader(destinationName: string) {
  updateSnapshot({
    navigation: { destinationName, fromPathname: window.location.pathname },
    delayMs: getActiveDelayMs(),
  });
}

export function showNavigationLoaderFor(href: string) {
  showNavigationLoader(findDestinationName(href));
}

export function hideNavigationLoader() {
  if (snapshot.navigation) updateSnapshot({ navigation: null });
}

export function hideNavigationLoaderAfterLeaving(currentPathname: string) {
  if (
    snapshot.navigation &&
    snapshot.navigation.fromPathname !== currentPathname
  ) {
    hideNavigationLoader();
  }
}

/** Dipanggil dari halaman tujuan, jadi namanya dibaca dari alamat yang sedang terbuka. */
export function showRouteLoader() {
  updateSnapshot({
    routeLoadingName: findDestinationName(window.location.pathname),
    delayMs: getActiveDelayMs(),
  });
}

export function hideRouteLoader() {
  updateSnapshot({ routeLoadingName: null });
}
