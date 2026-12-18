"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { rememberActiveLanguage } from "@/app/(app)/belajar/actions";
import type { LanguageCode } from "@/lib/languages";

type ActiveLanguageMemoryProps = {
  activeCode: LanguageCode;
  savedCode: LanguageCode | null;
  /** Hanya bahasa yang disebut alamat yang perlu diingat; tanpa itu halaman sudah memakai pilihan tersimpan. */
  isRequestedByAddress: boolean;
};

/**
 * Menyimpan Bahasa Aktif setelah halaman benar-benar dibuka, bukan saat server merender,
 * karena prefetch tautan bahasa lain juga merender halaman dan tidak boleh mengganti pilihan Akun.
 */
export function ActiveLanguageMemory({
  activeCode,
  savedCode,
  isRequestedByAddress,
}: ActiveLanguageMemoryProps) {
  const router = useRouter();

  useEffect(() => {
    if (!isRequestedByAddress || activeCode === savedCode) return;
    // Bila gagal (termasuk jaringan putus), halaman ini tetap benar; Akun hanya kembali ke pilihan lama di kunjungan berikutnya.
    void rememberActiveLanguage(activeCode).then(
      (isSaved) => {
        // Layout (sidebar) tidak dirender ulang saat berpindah halaman, jadi disegarkan agar ikut Bahasa Aktif.
        if (isSaved) router.refresh();
      },
      () => undefined,
    );
  }, [activeCode, savedCode, isRequestedByAddress, router]);

  return null;
}
