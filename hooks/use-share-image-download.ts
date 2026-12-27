import { toBlob } from "html-to-image";
import { useState } from "react";
import type { ShareCardSize } from "@/lib/achievement/share-card";
import { inlineSvgPaint } from "@/lib/inline-svg-paint";

type DownloadStatus = "idle" | "saving" | "failed";

// Rasio piksel 1 agar ukuran file sama persis dengan ukuran kartu, bukan dikali kepadatan layar perangkat.
const EXPORT_PIXEL_RATIO = 1;

// Tanpa header ini next/image mengirim JPEG, sehingga latar transparan medali menjadi kotak hitam di hasil unduhan.
const IMAGE_REQUEST: RequestInit = {
  headers: { Accept: "image/webp,image/png,*/*" },
};

function saveBlobAsFile(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

/** Mengubah elemen kartu bagikan menjadi PNG di browser; null bila gagal dibuat. */
export async function renderShareImage(
  cardElement: HTMLElement,
  size: ShareCardSize,
): Promise<Blob | null> {
  const restoreSvgPaint = inlineSvgPaint(cardElement);
  try {
    return await toBlob(cardElement, {
      ...size,
      pixelRatio: EXPORT_PIXEL_RATIO,
      cacheBust: true,
      // Semua gambar next/image beralamat /_next/image dan hanya beda query; tanpa ini medali dari unduhan sebelumnya terpakai lagi.
      includeQueryParams: true,
      fetchRequestInit: IMAGE_REQUEST,
    });
  } catch {
    return null;
  } finally {
    restoreSvgPaint();
  }
}

/** Mengubah elemen kartu bagikan menjadi PNG di browser lalu mengunduhnya. */
export function useShareImageDownload() {
  const [status, setStatus] = useState<DownloadStatus>("idle");

  async function download(
    cardElement: HTMLElement | null,
    fileName: string,
    size: ShareCardSize,
  ) {
    if (!cardElement) return;
    setStatus("saving");
    const blob = await renderShareImage(cardElement, size);
    if (blob) saveBlobAsFile(blob, fileName);
    setStatus(blob ? "idle" : "failed");
  }

  return { status, download };
}
