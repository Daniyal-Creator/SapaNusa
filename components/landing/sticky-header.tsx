"use client";

import type { ReactNode } from "react";
import { useCondensedHeader } from "@/hooks/use-condensed-header";

type StickyHeaderProps = { children: ReactNode };

// Header menempel di atas dan memberi tanda data-condensed saat halaman di-scroll,
// supaya isi header (komponen server) bisa ikut menyesuaikan lewat varian group-data Tailwind.
// data-sticky-header dipakai globals.css untuk memberi jarak scroll-padding pada tautan #section.
export function StickyHeader({ children }: StickyHeaderProps) {
  const isCondensed = useCondensedHeader();

  return (
    <header
      data-sticky-header
      data-condensed={isCondensed}
      className="group/header sticky top-0 z-30 bg-page transition-[background-color,box-shadow] duration-250 ease-standard data-[condensed=true]:bg-page/85 data-[condensed=true]:shadow-header data-[condensed=true]:backdrop-blur-md"
    >
      {children}
    </header>
  );
}
