import { findDestinationName } from "@/lib/page-transition";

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
};

const IDLE_SNAPSHOT: PageTransitionSnapshot = {
  navigation: null,
  routeLoadingName: null,
};

let snapshot = IDLE_SNAPSHOT;
const listeners = new Set<() => void>();

function updateSnapshot(changes: Partial<PageTransitionSnapshot>) {
  snapshot = { ...snapshot, ...changes };
  listeners.forEach((listener) => listener());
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

export function showRouteLoader(destinationName: string) {
  updateSnapshot({ routeLoadingName: destinationName });
}

export function hideRouteLoader() {
  updateSnapshot({ routeLoadingName: null });
}
