import { useSyncExternalStore } from "react";
import { formatMedalOwner } from "@/lib/achievement/medal-owner";

function subscribeToNothing() {
  return () => {};
}

/**
 * Tulisan nama dan tanggal raih di medali. Tanggalnya diambil di perangkat pemain,
 * jadi saat render server hasilnya null agar halaman tidak membekukan tanggal hari render.
 */
export function useMedalOwnerLabel(learnerName?: string): string | null {
  return useSyncExternalStore(
    subscribeToNothing,
    () => (learnerName ? formatMedalOwner(learnerName, new Date()) : null),
    () => null,
  );
}
