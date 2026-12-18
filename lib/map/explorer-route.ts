export type MapPoint = { x: number; y: number };

export type JourneyLegKind = "walk" | "jump";

export type JourneyLeg = {
  kind: JourneyLegKind;
  from: MapPoint;
  to: MapPoint;
  /** Tinggi lompatan dalam satuan peta; 0 untuk jalan kaki. */
  arcHeight: number;
  durationMs: number;
};

export type JourneyPosition = {
  leg: JourneyLeg;
  legIndex: number;
  legProgress: number;
  elapsedInLegMs: number;
};

const NUMBER_PATTERN = /-?\d+(?:\.\d+)?/g;

// Kecepatan jalan di layar; perjalanan panjang dibatasi agar pemain tidak menunggu lama.
const WALK_PX_PER_MS = 0.13;
const MIN_WALK_MS = 500;
const MAX_WALK_MS = 3200;
// Jalan sependek ini dianggap sudah sampai, supaya Nusa tidak melangkah di tempat.
const MIN_WALK_SCREEN_PX = 4;

// Sama dengan urutan pose lompat di jalur belajar: berdiri, ancang-ancang, melompat, puncak, turun, mendarat.
export const JUMP_DURATION_MS = 950;
const JUMP_POSE_STARTS_MS = [0, 110, 330, 480, 630, 780] as const;
const JUMP_LIFTOFF_MS = 330;
const JUMP_TOUCHDOWN_MS = 780;
const JUMP_ARC_RATIO = 0.45;
const MIN_JUMP_ARC_SCREEN_PX = 36;

/** Titik-titik sudut path SVG absolut, dijarangkan agar pencarian pantai tetap ringan. */
export function samplePathPoints(
  pathData: string,
  maxPoints: number,
): MapPoint[] {
  const numbers = pathData.match(NUMBER_PATTERN)?.map(Number) ?? [];
  const pointCount = Math.floor(numbers.length / 2);
  const stride = Math.max(1, Math.ceil(pointCount / maxPoints));
  const points: MapPoint[] = [];
  for (let index = 0; index < pointCount; index += stride) {
    points.push({ x: numbers[index * 2], y: numbers[index * 2 + 1] });
  }
  return points;
}

function distanceBetween(first: MapPoint, second: MapPoint): number {
  return Math.hypot(second.x - first.x, second.y - first.y);
}

/** Pasangan titik pantai terdekat antara dua pulau: tempat Nusa melompat dan mendarat. */
export function closestPointPair(
  fromPoints: readonly MapPoint[],
  toPoints: readonly MapPoint[],
): [MapPoint, MapPoint] | null {
  let best: [MapPoint, MapPoint] | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const from of fromPoints) {
    for (const to of toPoints) {
      const distance = distanceBetween(from, to);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = [from, to];
      }
    }
  }
  return best;
}

export function walkDurationMs(screenDistancePx: number): number {
  return Math.min(
    MAX_WALK_MS,
    Math.max(MIN_WALK_MS, screenDistancePx / WALK_PX_PER_MS),
  );
}

type JourneyPlan = {
  from: MapPoint;
  to: MapPoint;
  /** Titik pantai pulau asal dan tujuan; kosong bila masih satu pulau. */
  fromCoast: readonly MapPoint[];
  toCoast: readonly MapPoint[];
  /** Satuan peta per piksel layar, agar kecepatan dan tinggi lompatan sama di setiap zoom. */
  unitsPerScreenPx: number;
};

/** Satu pulau: jalan saja. Beda pulau: jalan ke pantai terdekat, lompat, lalu jalan ke tujuan. */
export function planJourney({
  from,
  to,
  fromCoast,
  toCoast,
  unitsPerScreenPx,
}: JourneyPlan): JourneyLeg[] {
  const crossing = closestPointPair(fromCoast, toCoast);
  if (!crossing) return walkLegs(from, to, unitsPerScreenPx);

  const [takeoff, landing] = crossing;
  const jumpArc = Math.max(
    distanceBetween(takeoff, landing) * JUMP_ARC_RATIO,
    MIN_JUMP_ARC_SCREEN_PX * unitsPerScreenPx,
  );
  return [
    ...walkLegs(from, takeoff, unitsPerScreenPx),
    {
      kind: "jump",
      from: takeoff,
      to: landing,
      arcHeight: jumpArc,
      durationMs: JUMP_DURATION_MS,
    },
    ...walkLegs(landing, to, unitsPerScreenPx),
  ];
}

function walkLegs(
  from: MapPoint,
  to: MapPoint,
  unitsPerScreenPx: number,
): JourneyLeg[] {
  const screenDistance = distanceBetween(from, to) / unitsPerScreenPx;
  if (!(screenDistance >= MIN_WALK_SCREEN_PX)) return [];
  return [
    {
      kind: "walk",
      from,
      to,
      arcHeight: 0,
      durationMs: walkDurationMs(screenDistance),
    },
  ];
}

export function journeyDurationMs(legs: readonly JourneyLeg[]): number {
  return legs.reduce((total, leg) => total + leg.durationMs, 0);
}

/** Leg yang sedang dijalani pada waktu tertentu; null bila perjalanan sudah selesai. */
export function locateInJourney(
  legs: readonly JourneyLeg[],
  elapsedMs: number,
): JourneyPosition | null {
  let legStartMs = 0;
  for (const [legIndex, leg] of legs.entries()) {
    const elapsedInLegMs = elapsedMs - legStartMs;
    if (elapsedInLegMs < leg.durationMs) {
      return {
        leg,
        legIndex,
        legProgress: Math.max(0, elapsedInLegMs / leg.durationMs),
        elapsedInLegMs: Math.max(0, elapsedInLegMs),
      };
    }
    legStartMs += leg.durationMs;
  }
  return null;
}

/** Kemajuan setiap leg (0 sampai 1) pada waktu tertentu, untuk membuka jejak sedikit demi sedikit. */
export function legProgressesAt(
  legs: readonly JourneyLeg[],
  elapsedMs: number,
): number[] {
  let legStartMs = 0;
  return legs.map((leg) => {
    const progress = (elapsedMs - legStartMs) / leg.durationMs;
    legStartMs += leg.durationMs;
    return Math.min(1, Math.max(0, progress));
  });
}

/** Seberapa jauh Nusa sudah berpindah di leg ini; saat ancang-ancang dan mendarat ia diam di tempat. */
export function legTravelProgress(
  leg: JourneyLeg,
  legProgress: number,
): number {
  const travel =
    leg.kind === "jump"
      ? (legProgress * JUMP_DURATION_MS - JUMP_LIFTOFF_MS) /
        (JUMP_TOUCHDOWN_MS - JUMP_LIFTOFF_MS)
      : legProgress;
  return Math.min(1, Math.max(0, travel));
}

/** Titik di tanah (untuk bayangan) dan ketinggian Nusa di atasnya. */
export function pointOnLeg(
  leg: JourneyLeg,
  legProgress: number,
): { ground: MapPoint; lift: number } {
  const travel = legTravelProgress(leg, legProgress);
  return {
    ground: {
      x: leg.from.x + (leg.to.x - leg.from.x) * travel,
      y: leg.from.y + (leg.to.y - leg.from.y) * travel,
    },
    // Parabola: nol di kedua ujung, tertinggi di tengah.
    lift: leg.arcHeight * 4 * travel * (1 - travel),
  };
}

/** Indeks pose lompat (0 = berdiri … 5 = mendarat) untuk kemajuan lompatan. */
export function jumpPoseIndex(legProgress: number): number {
  const elapsedMs = legProgress * JUMP_DURATION_MS;
  let poseIndex = 0;
  for (const [index, startMs] of JUMP_POSE_STARTS_MS.entries()) {
    if (elapsedMs >= startMs) poseIndex = index;
  }
  return poseIndex;
}

export function legToPathData({ from, to, arcHeight }: JourneyLeg): string {
  if (arcHeight === 0) return `M${from.x} ${from.y} L${to.x} ${to.y}`;
  // Titik kendali kurva kuadratik dua kali tinggi puncak agar puncaknya pas setinggi lompatan.
  const controlX = (from.x + to.x) / 2;
  const controlY = (from.y + to.y) / 2 - arcHeight * 2;
  return `M${from.x} ${from.y} Q${controlX} ${controlY} ${to.x} ${to.y}`;
}

export function isFacingRight(leg: JourneyLeg): boolean {
  return leg.to.x >= leg.from.x;
}
