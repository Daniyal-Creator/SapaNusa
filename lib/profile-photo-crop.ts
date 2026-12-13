export const MIN_CROP_ZOOM = 1;
export const MAX_CROP_ZOOM = 3;
const MAX_PAN = 1;

export type ImageSize = { width: number; height: number };

/** Zoom 1 memuat sisi terpendek gambar. Pan -1 sampai 1 adalah posisi di antara dua tepi ruang geser yang tersisa. */
export type CropView = { zoom: number; panX: number; panY: number };

export type CropRect = { x: number; y: number; size: number };

export const INITIAL_CROP_VIEW: CropView = {
  zoom: MIN_CROP_ZOOM,
  panX: 0,
  panY: 0,
};

function clampPan(pan: number) {
  return Math.min(MAX_PAN, Math.max(-MAX_PAN, pan));
}

function getCropSize(image: ImageSize, zoom: number) {
  return Math.min(image.width, image.height) / zoom;
}

/** Persegi sumber (dalam piksel gambar asli) yang akan menjadi Foto Profil. */
export function getCropRect(image: ImageSize, view: CropView): CropRect {
  const size = getCropSize(image, view.zoom);
  return {
    x: ((image.width - size) / 2) * (1 + view.panX),
    y: ((image.height - size) / 2) * (1 + view.panY),
    size,
  };
}

function panAlongAxis(
  pan: number,
  dragPixels: number,
  sourcePerPixel: number,
  freeRoom: number,
) {
  if (freeRoom === 0) return pan;
  return clampPan(pan - (dragPixels * sourcePerPixel) / freeRoom);
}

/** Menyeret gambar ke kanan menampilkan bagian kirinya, jadi pan bergerak berlawanan arah seretan. */
export function dragCropView(
  image: ImageSize,
  view: CropView,
  dragX: number,
  dragY: number,
  frameSize: number,
): CropView {
  const size = getCropSize(image, view.zoom);
  const sourcePerPixel = size / frameSize;
  return {
    zoom: view.zoom,
    panX: panAlongAxis(
      view.panX,
      dragX,
      sourcePerPixel,
      (image.width - size) / 2,
    ),
    panY: panAlongAxis(
      view.panY,
      dragY,
      sourcePerPixel,
      (image.height - size) / 2,
    ),
  };
}
