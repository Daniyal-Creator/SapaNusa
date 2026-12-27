/** Cara mencapai satu titik: "overshoot" sedikit melewati nilainya lalu kembali. */
type Arrival = "overshoot";

/** Waktu dalam milidetik dan nilai yang dicapai saat itu. */
export type TrackKey = readonly [
  atMs: number,
  value: number,
  arrival?: Arrival,
];
export type Track = readonly TrackKey[];

type Point = { atMs: number; value: number };

const OVERSHOOT_AMOUNT = 0.12;
const OVERSHOOT_AT = 0.66;

/**
 * Nilai satu properti pada waktu tertentu, dimulai dari `startValue` di milidetik ke-0. Kurvanya
 * melewati semua titik tanpa berhenti di tiap titik, jadi gerakannya mengalir; ia hanya melambat
 * di puncak gerakan, saat nilainya ditahan, serta di awal dan akhir jalur.
 */
export function readTrack(
  track: Track,
  startValue: number,
  timeMs: number,
): number {
  const points = toPoints(track, startValue);
  const nextIndex = points.findIndex(({ atMs }) => timeMs < atMs);
  if (nextIndex === -1) return points[points.length - 1].value;
  if (nextIndex === 0) return startValue;

  const from = points[nextIndex - 1];
  const to = points[nextIndex];
  const duration = to.atMs - from.atMs;
  return hermite(
    (timeMs - from.atMs) / duration,
    from.value,
    to.value,
    getSpeed(points, nextIndex - 1) * duration,
    getSpeed(points, nextIndex) * duration,
  );
}

function toPoints(track: Track, startValue: number): Point[] {
  const points: Point[] = [{ atMs: 0, value: startValue }];
  for (const [atMs, value, arrival] of track) {
    const previous = points[points.length - 1];
    if (arrival === "overshoot") {
      points.push({
        atMs: previous.atMs + (atMs - previous.atMs) * OVERSHOOT_AT,
        value: value + (value - previous.value) * OVERSHOOT_AMOUNT,
      });
    }
    points.push({ atMs, value });
  }
  return points;
}

// Interpolasi kubik monoton: kecepatan nol di puncak dan di ujung, rata-rata harmonik di antaranya,
// sehingga kurva tidak pernah melampaui titiknya tanpa diminta.
function getSpeed(points: readonly Point[], index: number): number {
  if (index === 0 || index === points.length - 1) return 0;
  const before = getSlope(points[index - 1], points[index]);
  const after = getSlope(points[index], points[index + 1]);
  if (before * after <= 0) return 0;
  return (2 * before * after) / (before + after);
}

function getSlope(from: Point, to: Point): number {
  return (to.value - from.value) / (to.atMs - from.atMs);
}

function hermite(
  progress: number,
  start: number,
  end: number,
  startSpeed: number,
  endSpeed: number,
): number {
  const squared = progress ** 2;
  const cubed = progress ** 3;
  return (
    (2 * cubed - 3 * squared + 1) * start +
    (cubed - 2 * squared + progress) * startSpeed +
    (3 * squared - 2 * cubed) * end +
    (cubed - squared) * endSpeed
  );
}
