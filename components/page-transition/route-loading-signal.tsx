"use client";

import { useEffect } from "react";
import { hideRouteLoader, showRouteLoader } from "@/lib/page-transition-store";

// Dipakai di loading.tsx: alih-alih menggambar loading sendiri, overlay global yang sudah tampil
// dibiarkan tetap menyala sampai halaman siap, jadi animasinya tidak terputus.
export function RouteLoadingSignal() {
  useEffect(() => {
    showRouteLoader();
    return hideRouteLoader;
  }, []);

  return null;
}
