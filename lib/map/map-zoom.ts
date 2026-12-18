export type ViewBoxRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PathBounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
  area: number;
};

export type ZoomTransform = {
  tx: number;
  ty: number;
  scale: number;
};

const DEFAULT_VIEW_BOX: ViewBoxRect = { x: 0, y: 0, width: 1000, height: 368 };
const MIN_DIMENSION = 4;
const MIN_ZOOM_SCALE = 2.4;
const MAX_ZOOM_SCALE = 36;
const TARGET_FILL_RATIO = 0.68;
const NUMBER_PATTERN = /-?\d+(?:\.\d+)?/g;

export const IDENTITY_ZOOM: ZoomTransform = { tx: 0, ty: 0, scale: 1 };

export function parseViewBox(viewBox: string): ViewBoxRect {
  const parts = viewBox.trim().split(/\s+/).map(Number);
  if (parts.length !== 4 || parts.some((value) => Number.isNaN(value))) {
    return DEFAULT_VIEW_BOX;
  }
  return { x: parts[0], y: parts[1], width: parts[2], height: parts[3] };
}

/** Menghitung bounding box dan perkiraan luas dari koordinat absolut path SVG. */
export function getPathBounds(pathData: string): PathBounds {
  const matches = pathData.match(NUMBER_PATTERN);
  if (!matches || matches.length < 2) {
    return {
      minX: 0,
      minY: 0,
      maxX: 0,
      maxY: 0,
      width: 0,
      height: 0,
      cx: 0,
      cy: 0,
      area: 0,
    };
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (let index = 0; index + 1 < matches.length; index += 2) {
    const x = Number(matches[index]);
    const y = Number(matches[index + 1]);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const width = maxX - minX;
  const height = maxY - minY;

  return {
    minX,
    minY,
    maxX,
    maxY,
    width,
    height,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    area: width * height,
  };
}

export const JAVA_PROVINCE_IDS: ReadonlySet<string> = new Set([
  "banten",
  "dki-jakarta",
  "jawa-barat",
  "jawa-tengah",
  "di-yogyakarta",
  "jawa-timur",
]);

export function combinePathBounds(
  boundsList: readonly PathBounds[],
): PathBounds {
  const valid = boundsList.filter(
    (bounds) => bounds.width > 0 || bounds.height > 0,
  );
  if (valid.length === 0) {
    return {
      minX: 0,
      minY: 0,
      maxX: 0,
      maxY: 0,
      width: 0,
      height: 0,
      cx: 0,
      cy: 0,
      area: 0,
    };
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const bounds of valid) {
    if (bounds.minX < minX) minX = bounds.minX;
    if (bounds.minY < minY) minY = bounds.minY;
    if (bounds.maxX > maxX) maxX = bounds.maxX;
    if (bounds.maxY > maxY) maxY = bounds.maxY;
  }

  const width = maxX - minX;
  const height = maxY - minY;

  return {
    minX,
    minY,
    maxX,
    maxY,
    width,
    height,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    area: width * height,
  };
}

export function viewBoxToBounds(rect: ViewBoxRect): PathBounds {
  return {
    minX: rect.x,
    minY: rect.y,
    maxX: rect.x + rect.width,
    maxY: rect.y + rect.height,
    width: rect.width,
    height: rect.height,
    cx: rect.x + rect.width / 2,
    cy: rect.y + rect.height / 2,
    area: rect.width * rect.height,
  };
}

export function computeZoomTransform(
  bounds: PathBounds,
  viewBox: ViewBoxRect,
  centerXRatio = 0.5,
  targetFillRatio = TARGET_FILL_RATIO,
): ZoomTransform {
  if (bounds.width <= 0 && bounds.height <= 0) {
    return IDENTITY_ZOOM;
  }

  const boundedWidth = Math.max(bounds.width, MIN_DIMENSION);
  const boundedHeight = Math.max(bounds.height, MIN_DIMENSION);
  const rawScale =
    targetFillRatio /
    Math.max(boundedWidth / viewBox.width, boundedHeight / viewBox.height);
  const scale = Math.min(MAX_ZOOM_SCALE, Math.max(MIN_ZOOM_SCALE, rawScale));

  const centerX = viewBox.x + viewBox.width * centerXRatio;
  const centerY = viewBox.y + viewBox.height / 2;

  return {
    tx: centerX - scale * bounds.cx,
    ty: centerY - scale * bounds.cy,
    scale,
  };
}

export type ElementSize = { width: number; height: number };

/** Berapa piksel layar untuk satu satuan viewBox, dengan preserveAspectRatio "meet". */
export function screenPxPerViewBoxUnit(
  viewBox: ViewBoxRect,
  elementSize: ElementSize,
): number {
  if (elementSize.width <= 0 || elementSize.height <= 0) return 0;
  return Math.min(
    elementSize.width / viewBox.width,
    elementSize.height / viewBox.height,
  );
}

/**
 * Area peta (dalam koordinat peta sebelum zoom) yang terlihat di elemen SVG,
 * termasuk sisa ruang di luar viewBox yang tetap tampil karena "meet".
 */
export function visibleMapRect(
  viewBox: ViewBoxRect,
  elementSize: ElementSize,
  zoom: ZoomTransform,
): ViewBoxRect {
  const pxPerUnit = screenPxPerViewBoxUnit(viewBox, elementSize);
  const viewWidth =
    pxPerUnit > 0 ? elementSize.width / pxPerUnit : viewBox.width;
  const viewHeight =
    pxPerUnit > 0 ? elementSize.height / pxPerUnit : viewBox.height;
  const viewX = viewBox.x - (viewWidth - viewBox.width) / 2;
  const viewY = viewBox.y - (viewHeight - viewBox.height) / 2;
  return {
    x: (viewX - zoom.tx) / zoom.scale,
    y: (viewY - zoom.ty) / zoom.scale,
    width: viewWidth / zoom.scale,
    height: viewHeight / zoom.scale,
  };
}
