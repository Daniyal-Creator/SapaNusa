"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useNavigationLoader } from "@/hooks/use-navigation-loader";
import { NusaReadingLoader } from "./nusa-reading-loader";

// Dipasang sekali di root layout supaya loading tetap tampil saat halaman lama diganti halaman baru.
// Dibungkus Suspense karena usePathname() bersifat dinamis pada mode Cache Components.
export function PageTransitionOverlay() {
  return (
    <Suspense fallback={null}>
      <PageTransitionOverlayContent />
    </Suspense>
  );
}

function PageTransitionOverlayContent() {
  const destinationName = useNavigationLoader(usePathname());
  if (!destinationName) return null;
  return <NusaReadingLoader destinationName={destinationName} />;
}
