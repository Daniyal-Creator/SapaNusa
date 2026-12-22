"use client";

import type { ReactNode } from "react";
import { useCondensedHeader } from "@/hooks/use-condensed-header";

type StickyHeaderProps = { children: ReactNode };

// Pembungkus navbar mengambang: transparan dan menempel di atas, jadi yang terlihat hanya kapsulnya.
// Tanda data-condensed saat halaman di-scroll dipakai isi header lewat varian group-data Tailwind.
// data-sticky-header dipakai globals.css untuk memberi jarak scroll-padding pada tautan #section.
export function StickyHeader({ children }: StickyHeaderProps) {
  const isCondensed = useCondensedHeader();

  return (
    <header
      data-sticky-header
      data-condensed={isCondensed}
      className="group/header sticky top-0 z-30 px-3 pt-3 md:px-5"
    >
      {children}
    </header>
  );
}
