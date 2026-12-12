const COORDINATE_PRECISION = 100;

export type RadialRay = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

// Koordinat dibulatkan agar markup SVG dari server dan browser identik saat hidrasi,
// dan -0 dari sisa pembulatan sinus/kosinus disamakan dengan 0.
function roundCoordinate(value: number): number {
  const rounded =
    Math.round(value * COORDINATE_PRECISION) / COORDINATE_PRECISION;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/** Titik tengah `count` motif yang dibagi rata di antara `start` dan `end`. */
export function spreadEvenly(
  start: number,
  end: number,
  count: number,
): number[] {
  if (count <= 0) return [];
  const slotWidth = (end - start) / count;
  return Array.from({ length: count }, (_, index) =>
    roundCoordinate(start + slotWidth * (index + 0.5)),
  );
}

/** Garis sinar yang memancar rata dari satu titik pusat, dimulai dari arah atas. */
export function radialRays(
  centerX: number,
  centerY: number,
  innerRadius: number,
  outerRadius: number,
  count: number,
): RadialRay[] {
  if (count <= 0) return [];
  const angleStep = (2 * Math.PI) / count;
  return Array.from({ length: count }, (_, index) => {
    const angle = angleStep * index - Math.PI / 2;
    const directionX = Math.cos(angle);
    const directionY = Math.sin(angle);
    return {
      x1: roundCoordinate(centerX + directionX * innerRadius),
      y1: roundCoordinate(centerY + directionY * innerRadius),
      x2: roundCoordinate(centerX + directionX * outerRadius),
      y2: roundCoordinate(centerY + directionY * outerRadius),
    };
  });
}
