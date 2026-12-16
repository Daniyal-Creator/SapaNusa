"use client";

import { useEffect } from "react";
import { hideRouteLoader, showRouteLoader } from "@/lib/page-transition-store";

type RouteLoadingSignalProps = { destinationName: string };

// Dipakai di loading.tsx: alih-alih menggambar loading sendiri, overlay global yang sudah tampil
// dibiarkan tetap menyala sampai halaman siap, jadi animasinya tidak terputus.
export function RouteLoadingSignal({
  destinationName,
}: RouteLoadingSignalProps) {
  useEffect(() => {
    showRouteLoader(destinationName);
    return hideRouteLoader;
  }, [destinationName]);

  return null;
}
