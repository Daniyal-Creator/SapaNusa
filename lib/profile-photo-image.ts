import type { CropRect } from "@/lib/profile-photo-crop";

/** Sisi Foto Profil setelah dipotong; cukup tajam untuk podium dan tetap ringan diunggah. */
const PHOTO_OUTPUT_SIZE = 256;
const PHOTO_OUTPUT_TYPE = "image/webp";
const PHOTO_OUTPUT_QUALITY = 0.85;

export function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  return new Promise((resolve, reject) => {
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
}

// Browser yang belum bisa membuat WebP memberi PNG; server menerima keduanya.
export function renderCroppedPhoto(
  image: HTMLImageElement,
  rect: CropRect,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_OUTPUT_SIZE;
  canvas.height = PHOTO_OUTPUT_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(new Error("Canvas 2D tidak tersedia"));
  context.drawImage(
    image,
    rect.x,
    rect.y,
    rect.size,
    rect.size,
    0,
    0,
    PHOTO_OUTPUT_SIZE,
    PHOTO_OUTPUT_SIZE,
  );
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob gagal"))),
      PHOTO_OUTPUT_TYPE,
      PHOTO_OUTPUT_QUALITY,
    ),
  );
}
