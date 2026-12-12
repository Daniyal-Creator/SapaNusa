"use client";

import { useEffect, useState } from "react";
import { getNextHeaderCondensed } from "@/lib/landing-header";

// Bernilai true saat halaman sudah di-scroll turun, supaya header sticky bisa tampil lebih ramping.
export function useCondensedHeader() {
  const [isCondensed, setIsCondensed] = useState(false);

  useEffect(() => {
    let frameId: number | null = null;

    function updateCondensed() {
      frameId = null;
      setIsCondensed((current) =>
        getNextHeaderCondensed(current, window.scrollY),
      );
    }

    function scheduleUpdate() {
      if (frameId === null) frameId = requestAnimationFrame(updateCondensed);
    }

    // Halaman bisa dibuka di tengah (tautan #peta atau muat ulang), jadi posisi awal ikut dicek.
    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, []);

  return isCondensed;
}
