import { useSyncExternalStore } from "react";

const TICK_MS = 1_000;

function subscribe(onTick: () => void) {
  const intervalId = setInterval(onTick, TICK_MS);
  return () => clearInterval(intervalId);
}

// Dibulatkan per detik agar nilai yang sama dikembalikan di antara dua detak.
function readNow() {
  return Math.floor(Date.now() / TICK_MS) * TICK_MS;
}

/** Waktu sekarang yang berdetak tiap detik; null saat render server dan hydration, agar HTML keduanya sama. */
export function useNow(): number | null {
  return useSyncExternalStore(subscribe, readNow, () => null);
}
