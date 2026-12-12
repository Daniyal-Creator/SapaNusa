// Ukuran dalam satuan label: satu satuan label digambar sebesar mapUnitsPerLabelUnit satuan peta.
export const FULL_LABEL_HEIGHT = 28;
export const COMPACT_LABEL_HEIGHT = 18;
const LABEL_GAP = 10;
const PIN_GAP = 5;
const PIN_HALF_WIDTH = 9;
const PIN_HEIGHT = 27;
const UNMEASURED_SCREEN_RATIO = 1;
// Peta yang lebih sempit dari ini (layar HP) hanya memuat nama kota di label, karena nama bahasa sudah ada di panel.
const COMPACT_BELOW_MAP_WIDTH_PX = 640;
// Batas bawah & atas rasio layar agar pin dan label tetap terbaca di HP dan tidak membesar berlebihan pada viewBox kecil (misalnya view="java").
const MIN_LABEL_SCREEN_RATIO = 0.9;
export const MAX_LABEL_SCREEN_RATIO = 1.15;

export type Box = { left: number; top: number; right: number; bottom: number };

export type CityLabelInput = {
  id: string;
  /** Posisi pin dalam satuan label. */
  x: number;
  y: number;
  width: number;
};

/** Titik tengah atas label, relatif terhadap ujung pin, dalam satuan label. */
export type LabelPlacement = { dx: number; dy: number };

export type CityLabelSizing = {
  mapUnitsPerLabelUnit: number;
  isCompact: boolean;
  labelHeight: number;
};

/**
 * Menentukan skala label kota agar ukuran pin dan label stabil di layar:
 * tidak terlalu kecil di HP, dan tidak membesar berlebihan saat viewBox sempit (seperti peta Pulau Jawa).
 */
export function cityLabelSizing({
  screenPxPerMapUnit,
  zoomScale,
  mapWidthPx,
}: {
  screenPxPerMapUnit: number;
  zoomScale: number;
  mapWidthPx: number;
}): CityLabelSizing {
  const isMeasured = screenPxPerMapUnit > 0;
  const screenRatio = isMeasured ? screenPxPerMapUnit : UNMEASURED_SCREEN_RATIO;
  const isCompact = isMeasured && mapWidthPx < COMPACT_BELOW_MAP_WIDTH_PX;
  const labelScreenRatio = Math.min(
    MAX_LABEL_SCREEN_RATIO,
    Math.max(screenRatio, MIN_LABEL_SCREEN_RATIO),
  );
  return {
    mapUnitsPerLabelUnit: labelScreenRatio / (screenRatio * zoomScale),
    isCompact,
    labelHeight: isCompact ? COMPACT_LABEL_HEIGHT : FULL_LABEL_HEIGHT,
  };
}

function labelBox(
  { x, y, width }: CityLabelInput,
  { dx, dy }: LabelPlacement,
  labelHeight: number,
): Box {
  const top = y + dy;
  return {
    left: x + dx - width / 2,
    right: x + dx + width / 2,
    top,
    bottom: top + labelHeight,
  };
}

function pinBox({ x, y }: CityLabelInput): Box {
  return {
    left: x - PIN_HALF_WIDTH,
    right: x + PIN_HALF_WIDTH,
    top: y - PIN_HEIGHT,
    bottom: y,
  };
}

function overlaps(first: Box, second: Box): boolean {
  return (
    first.left < second.right &&
    second.left < first.right &&
    first.top < second.bottom &&
    second.top < first.bottom
  );
}

function isInside(inner: Box, outer: Box): boolean {
  return (
    inner.left >= outer.left &&
    inner.right <= outer.right &&
    inner.top >= outer.top &&
    inner.bottom <= outer.bottom
  );
}

// Urutan coba 8 arah: bawah, atas, kanan, kiri, lalu 4 sudut diagonal agar semua nama kota di provinsi padat tetap muat.
function candidatePlacements(
  width: number,
  labelHeight: number,
): LabelPlacement[] {
  const sideDx = width / 2 + LABEL_GAP;
  const diagDx = width / 2 + PIN_GAP;
  const sideDy = -PIN_HEIGHT / 2 - labelHeight / 2;
  const aboveDy = -PIN_HEIGHT - PIN_GAP - labelHeight;
  return [
    { dx: 0, dy: PIN_GAP },
    { dx: 0, dy: aboveDy },
    { dx: sideDx, dy: sideDy },
    { dx: -sideDx, dy: sideDy },
    { dx: diagDx, dy: PIN_GAP },
    { dx: -diagDx, dy: PIN_GAP },
    { dx: diagDx, dy: aboveDy },
    { dx: -diagDx, dy: aboveDy },
  ];
}

/**
 * Memilih posisi label kota agar tidak saling tumpuk, tidak menutupi pin lain,
 * dan tidak terpotong tepi peta (bila visibleBounds diberikan).
 * Label yang lebih dulu di daftar (misalnya kota terpilih) mendapat tempat lebih dulu.
 * Bila semua 8 posisi gagal, labelnya disembunyikan (null) dan hanya pinnya yang tampil.
 */
export function layoutCityLabels(
  labels: CityLabelInput[],
  labelHeight: number,
  visibleBounds?: Box,
): Map<string, LabelPlacement | null> {
  const pins = labels.map(pinBox);
  const placed: Box[] = [];
  const result = new Map<string, LabelPlacement | null>();

  for (const label of labels) {
    const placement = candidatePlacements(label.width, labelHeight).find(
      (candidate) => {
        const box = labelBox(label, candidate, labelHeight);
        if (visibleBounds && !isInside(box, visibleBounds)) return false;
        return ![...placed, ...pins].some((obstacle) =>
          overlaps(box, obstacle),
        );
      },
    );
    if (placement) placed.push(labelBox(label, placement, labelHeight));
    result.set(label.id, placement ?? null);
  }
  return result;
}
