"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { preload } from "react-dom";
import {
  openDuelRoom,
  openRoleplayRoom,
  type OpenRoomResult,
} from "@/app/(app)/main/actions";
import { useGateTransition } from "@/hooks/use-gate-transition";
import { GATE_IMAGES } from "@/lib/gate-assets";
import {
  dismissGateError,
  failGateTransition,
  startGateTransition,
  waitForGateClosed,
} from "@/lib/gate-transition-store";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

type AppRouter = ReturnType<typeof useRouter>;

function preloadGateImages() {
  GATE_IMAGES.forEach((src) => preload(src, { as: "image" }));
}

// Halaman baru baru dibuka setelah gerbang tertutup rapat, agar kerangka loading tidak sempat terlihat.
async function pushBehindGate(router: AppRouter, href: string) {
  await waitForGateClosed();
  router.push(href);
}

// Pindah halaman lewat Gerbang Nusantara: gerbang menutup dulu, halaman berganti di baliknya,
// lalu gerbang terbuka begitu halaman tujuan memberi tanda siap.
export function useGateNavigation(languageCode: LanguageCode) {
  const router = useRouter();
  const gate = useGateTransition();
  const [, startTransition] = useTransition();
  const isBusy = gate.phase !== "idle";

  preloadGateImages();

  // Pesan gagal tidak ikut terbawa ke halaman yang dibuka berikutnya.
  useEffect(() => dismissGateError, []);

  // Gerbang menutup selama Room dibuat, lalu terbuka ke Ruang Tunggu-nya; bila gagal gerbang kembali ke halaman ini.
  function enterNewRoom(
    openRoom: (languageCode: LanguageCode) => Promise<OpenRoomResult>,
  ) {
    if (!startGateTransition(languageCode, "lobby")) return;
    startTransition(async () => {
      try {
        const result = await openRoom(languageCode);
        if (!result.ok) {
          failGateTransition(result.error);
          return;
        }
        await pushBehindGate(router, result.path);
      } catch {
        failGateTransition(UI_TEXT.gateTransition.createFailed);
      }
    });
  }

  /** Kembali ke halaman Main; halaman itu membuka gerbang lewat GateArrival. */
  function returnThroughGate(href: string) {
    if (!startGateTransition(languageCode, "arena")) return;
    startTransition(() => pushBehindGate(router, href));
  }

  return {
    isBusy,
    errorMessage: isBusy ? null : gate.errorMessage,
    /** Buat Room Adu Kosakata baru lalu masuk ke Ruang Tunggu-nya. */
    enterNewDuelRoom: () => enterNewRoom(openDuelRoom),
    /** Buat Room Ruang Peran baru lalu masuk ke Ruang Tunggu-nya (tombol Cari Partner). */
    enterNewRoleplayRoom: () => enterNewRoom(openRoleplayRoom),
    returnThroughGate,
  };
}

/** Masuk ke Room yang sudah ada (lewat kode); warna langit dan baju Nusa mengikuti bahasa Room itu. */
export function useEnterRoomThroughGate() {
  const router = useRouter();
  const gate = useGateTransition();
  const [, startTransition] = useTransition();

  preloadGateImages();

  function enterRoom(path: string, roomLanguageCode: LanguageCode) {
    if (!startGateTransition(roomLanguageCode, "lobby")) return;
    startTransition(() => pushBehindGate(router, path));
  }

  return { isBusy: gate.phase !== "idle", enterRoom };
}
