import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ShareCardSize } from "@/lib/achievement/share-card";
import { renderShareImage } from "./use-share-image-download";

export type NativeShareStatus =
  | "idle"
  | "preparing"
  | "failed"
  /** Gambar butuh waktu dibuat sehingga browser menolak membuka lembar bagikan; tekan sekali lagi. */
  | "ready-to-retry";

export type NativeShareMessage = {
  /** Kalimat ajakan yang ikut terkirim bersama gambar. */
  text: string;
  url: string;
};

// Gambar mulai dibuat sedikit setelah pratinjau tampil, agar gambar di kartu sempat termuat lebih dulu.
const PREPARE_DELAY_MS = 400;

const subscribeToNothing = () => () => {};

function canShareImageFiles(): boolean {
  if (!("share" in navigator) || !("canShare" in navigator)) return false;
  const probe = new File([""], "probe.png", { type: "image/png" });
  return navigator.canShare({ files: [probe] });
}

/** Lembar bagikan perangkat yang menerima berkas gambar; server selalu menganggapnya tidak ada agar hidrasi cocok. */
export function useCanShareImageFiles(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    canShareImageFiles,
    () => false,
  );
}

type UseNativeImageShareOptions = {
  getCardElement: () => HTMLElement | null;
  /** Kunci gambar saat ini (misalnya ukurannya); gambar dibuat ulang bila kuncinya berganti. */
  cardKey: string;
  size: ShareCardSize;
  fileName: string;
  message: NativeShareMessage;
  isEnabled: boolean;
};

/**
 * Membagikan kartu sebagai berkas PNG bersama link lewat lembar bagikan perangkat.
 * Gambar disiapkan lebih awal karena browser hanya mengizinkan lembar bagikan dibuka tepat setelah tombol ditekan.
 */
export function useNativeImageShare({
  getCardElement,
  cardKey,
  size,
  fileName,
  message,
  isEnabled,
}: UseNativeImageShareOptions) {
  const [status, setStatus] = useState<NativeShareStatus>("idle");
  const preparedImages = useRef(new Map<string, Blob>());

  useEffect(() => {
    if (!isEnabled || preparedImages.current.has(cardKey)) return;
    let isCancelled = false;
    const timer = window.setTimeout(async () => {
      const cardElement = getCardElement();
      if (!cardElement) return;
      const blob = await renderShareImage(cardElement, size);
      if (blob && !isCancelled) preparedImages.current.set(cardKey, blob);
    }, PREPARE_DELAY_MS);
    return () => {
      isCancelled = true;
      window.clearTimeout(timer);
    };
  }, [cardKey, getCardElement, isEnabled, size]);

  async function share() {
    const cardElement = getCardElement();
    if (!cardElement) return;
    let blob = preparedImages.current.get(cardKey) ?? null;
    if (!blob) {
      setStatus("preparing");
      blob = await renderShareImage(cardElement, size);
      if (!blob) {
        setStatus("failed");
        return;
      }
      preparedImages.current.set(cardKey, blob);
    }

    const file = new File([blob], fileName, { type: "image/png" });
    // Link ditulis di teks juga, karena sebagian aplikasi membuang kolom url bila ada berkas yang ikut.
    const data: ShareData = {
      files: [file],
      text: `${message.text}\n${message.url}`,
    };
    try {
      await navigator.share(data);
      setStatus("idle");
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      // Menutup lembar bagikan dilaporkan sebagai AbortError; itu bukan galat.
      if (name === "AbortError") setStatus("idle");
      else if (name === "NotAllowedError") setStatus("ready-to-retry");
      else setStatus("failed");
    }
  }

  return { status, share };
}
