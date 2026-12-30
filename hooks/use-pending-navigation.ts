"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/**
 * Pindah halaman di dalam transisi React, jadi tujuan yang sedang dimuat tetap diketahui
 * sampai halaman baru selesai digambar. Berguna saat hanya parameter alamat yang berganti,
 * karena di situ loading.tsx tidak ikut tampil.
 */
export function usePendingNavigation<Target>() {
  const router = useRouter();
  const [isNavigating, startNavigating] = useTransition();
  const [requestedTarget, setRequestedTarget] = useState<Target | null>(null);

  function navigateTo(target: Target, href: string) {
    setRequestedTarget(target);
    startNavigating(() => router.push(href));
  }

  return {
    pendingTarget: isNavigating ? requestedTarget : null,
    navigateTo,
  };
}
