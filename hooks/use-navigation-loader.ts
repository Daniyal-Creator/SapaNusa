"use client";

import { useEffect, useSyncExternalStore } from "react";
import { findLoaderDestination } from "@/lib/page-transition";
import {
  getIdlePageTransitionSnapshot,
  getPageTransitionSnapshot,
  hideNavigationLoader,
  hideNavigationLoaderAfterLeaving,
  showNavigationLoaderFor,
  subscribeToPageTransition,
} from "@/lib/page-transition-store";

// Batas aman bila navigasi dibatalkan diam-diam (misalnya tautan ditolak), supaya loading tidak menutup layar selamanya.
const MAX_NAVIGATION_LOADER_MS = 15_000;

function showLoaderForLinkClick(event: MouseEvent) {
  const anchor =
    event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(anchor instanceof HTMLAnchorElement)) return;

  const destination = findLoaderDestination(
    {
      href: anchor.href,
      target: anchor.target,
      hasDownload: anchor.hasAttribute("download"),
      button: event.button,
      hasModifierKey:
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey,
    },
    new URL(window.location.href),
  );
  if (destination) showNavigationLoaderFor(destination);
}

// Halaman yang dibuka lagi lewat tombol Kembali bisa dipulihkan dari bfcache lengkap dengan loading-nya.
function hideLoaderOnRestoredPage(event: PageTransitionEvent) {
  if (event.persisted) hideNavigationLoader();
}

type ActiveLoader = { destinationName: string; delayMs: number };

/** Halaman tujuan dan jeda tampil selama loading berjalan, atau null bila tidak sedang pindah halaman. */
export function useNavigationLoader(pathname: string): ActiveLoader | null {
  const { navigation, routeLoadingName, delayMs } = useSyncExternalStore(
    subscribeToPageTransition,
    getPageTransitionSnapshot,
    getIdlePageTransitionSnapshot,
  );

  useEffect(() => {
    document.addEventListener("click", showLoaderForLinkClick);
    window.addEventListener("pageshow", hideLoaderOnRestoredPage);
    return () => {
      document.removeEventListener("click", showLoaderForLinkClick);
      window.removeEventListener("pageshow", hideLoaderOnRestoredPage);
    };
  }, []);

  useEffect(() => hideNavigationLoaderAfterLeaving(pathname), [pathname]);

  useEffect(() => {
    if (!navigation) return;
    const timer = setTimeout(hideNavigationLoader, MAX_NAVIGATION_LOADER_MS);
    return () => clearTimeout(timer);
  }, [navigation]);

  const destinationName = navigation?.destinationName ?? routeLoadingName;
  return destinationName ? { destinationName, delayMs } : null;
}
