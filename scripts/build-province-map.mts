// Mengubah GeoJSON batas provinsi geoBoundaries (gbOpen IDN ADM1, ODbL 1.0) menjadi path SVG ringan untuk peta.
// Jalankan: node scripts/build-province-map.mts <geoBoundaries-IDN-ADM1_simplified.geojson>
import { readFileSync, writeFileSync } from "node:fs";

type Point = [number, number];
type Ring = Point[];
type Bounds = { minX: number; minY: number; maxX: number; maxY: number };

type Feature = {
  properties: { shapeName: string };
  geometry:
    | { type: "Polygon"; coordinates: Ring[] }
    | { type: "MultiPolygon"; coordinates: Ring[][] };
};

const OUTPUT_PATH = "public/maps/indonesia-provinces.json";
const MAP_WIDTH = 1000;
const SIMPLIFY_TOLERANCE = 0.25;
const MIN_ISLAND_AREA = 1.5;
const VIEW_PADDING = 8;
const JAVA_PROVINCE_IDS = [
  "banten",
  "dki-jakarta",
  "jawa-barat",
  "jawa-tengah",
  "di-yogyakarta",
  "jawa-timur",
];

const PROVINCE_NAMES: Record<string, { id: string; name: string }> = {
  Aceh: { id: "aceh", name: "Aceh" },
  "North Sumatra": { id: "sumatera-utara", name: "Sumatera Utara" },
  "West Sumatra": { id: "sumatera-barat", name: "Sumatera Barat" },
  Riau: { id: "riau", name: "Riau" },
  "Riau Islands": { id: "kepulauan-riau", name: "Kepulauan Riau" },
  Jambi: { id: "jambi", name: "Jambi" },
  Bengkulu: { id: "bengkulu", name: "Bengkulu" },
  "South Sumatra": { id: "sumatera-selatan", name: "Sumatera Selatan" },
  "Bangka-Belitung Islands": {
    id: "kepulauan-bangka-belitung",
    name: "Kepulauan Bangka Belitung",
  },
  Lampung: { id: "lampung", name: "Lampung" },
  Banten: { id: "banten", name: "Banten" },
  "Jakarta Special Capital Region": { id: "dki-jakarta", name: "DKI Jakarta" },
  "West Java": { id: "jawa-barat", name: "Jawa Barat" },
  "Central Java": { id: "jawa-tengah", name: "Jawa Tengah" },
  "Special Region of Yogyakarta": {
    id: "di-yogyakarta",
    name: "DI Yogyakarta",
  },
  "East Java": { id: "jawa-timur", name: "Jawa Timur" },
  Bali: { id: "bali", name: "Bali" },
  "West Nusa Tenggara": {
    id: "nusa-tenggara-barat",
    name: "Nusa Tenggara Barat",
  },
  "East Nusa Tenggara": {
    id: "nusa-tenggara-timur",
    name: "Nusa Tenggara Timur",
  },
  "West Kalimantan": { id: "kalimantan-barat", name: "Kalimantan Barat" },
  "Central Kalimantan": {
    id: "kalimantan-tengah",
    name: "Kalimantan Tengah",
  },
  "South Kalimantan": {
    id: "kalimantan-selatan",
    name: "Kalimantan Selatan",
  },
  "East Kalimantan": { id: "kalimantan-timur", name: "Kalimantan Timur" },
  "North Kalimantan": { id: "kalimantan-utara", name: "Kalimantan Utara" },
  "North Sulawesi": { id: "sulawesi-utara", name: "Sulawesi Utara" },
  Gorontalo: { id: "gorontalo", name: "Gorontalo" },
  "Central Sulawesi": { id: "sulawesi-tengah", name: "Sulawesi Tengah" },
  "West Sulawesi": { id: "sulawesi-barat", name: "Sulawesi Barat" },
  "South Sulawesi": { id: "sulawesi-selatan", name: "Sulawesi Selatan" },
  "Southeast Sulawesi": {
    id: "sulawesi-tenggara",
    name: "Sulawesi Tenggara",
  },
  Maluku: { id: "maluku", name: "Maluku" },
  "North Maluku": { id: "maluku-utara", name: "Maluku Utara" },
  "West Papua": { id: "papua-barat", name: "Papua Barat" },
  Papua: { id: "papua", name: "Papua" },
};

export function ringArea(ring: Ring): number {
  let doubled = 0;
  ring.forEach(([x1, y1], index) => {
    const [x2, y2] = ring[(index + 1) % ring.length];
    doubled += x1 * y2 - x2 * y1;
  });
  return Math.abs(doubled) / 2;
}

function distanceToSegment([px, py]: Point, [ax, ay]: Point, [bx, by]: Point) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const t =
    lengthSquared === 0
      ? 0
      : Math.max(
          0,
          Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared),
        );
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

// Douglas–Peucker: buang titik yang menyimpang kurang dari tolerance dari garis lurus.
export function simplifyLine(points: Point[], tolerance: number): Point[] {
  if (points.length < 3) return points;
  const first = points[0];
  const last = points[points.length - 1];
  let farthestIndex = 0;
  let farthestDistance = 0;
  for (let index = 1; index < points.length - 1; index++) {
    const distance = distanceToSegment(points[index], first, last);
    if (distance > farthestDistance) {
      farthestIndex = index;
      farthestDistance = distance;
    }
  }
  if (farthestDistance <= tolerance) return [first, last];
  return [
    ...simplifyLine(points.slice(0, farthestIndex + 1), tolerance).slice(0, -1),
    ...simplifyLine(points.slice(farthestIndex), tolerance),
  ];
}

function ringToPath(ring: Ring): string {
  const [start, ...rest] = ring.map(
    ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`,
  );
  return `M${start}L${rest.join(" ")}Z`;
}

function boundsOf(points: Point[]): Bounds {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

function viewBoxOf({ minX, minY, maxX, maxY }: Bounds): string {
  return [
    minX - VIEW_PADDING,
    minY - VIEW_PADDING,
    maxX - minX + VIEW_PADDING * 2,
    maxY - minY + VIEW_PADDING * 2,
  ]
    .map((value) => Math.round(value))
    .join(" ");
}

function outerRings(feature: Feature): Ring[] {
  return feature.geometry.type === "Polygon"
    ? [feature.geometry.coordinates[0]]
    : feature.geometry.coordinates.map((polygon) => polygon[0]);
}

function buildMap(features: Feature[]) {
  const lonLatPoints = features.flatMap(outerRings).flat();
  const geoBounds = boundsOf(lonLatPoints);
  const scale = MAP_WIDTH / (geoBounds.maxX - geoBounds.minX);
  // Proyeksi ekuirektangular cukup karena Indonesia dekat khatulistiwa; y dibalik karena lintang naik ke atas.
  const project = ([lon, lat]: Point): Point => [
    (lon - geoBounds.minX) * scale,
    (geoBounds.maxY - lat) * scale,
  ];

  const provinces = features.map((feature) => {
    const province = PROVINCE_NAMES[feature.properties.shapeName];
    if (!province) {
      throw new Error(
        `Nama provinsi belum dipetakan: ${feature.properties.shapeName}`,
      );
    }
    const rings = outerRings(feature)
      .map((ring) => simplifyLine(ring.map(project), SIMPLIFY_TOLERANCE))
      .sort((a, b) => ringArea(b) - ringArea(a));
    // Pulau terbesar selalu disimpan agar provinsi kecil seperti DKI Jakarta tetap muncul.
    const kept = rings.filter(
      (ring, index) =>
        index === 0 || (ring.length > 3 && ringArea(ring) >= MIN_ISLAND_AREA),
    );
    return { ...province, rings: kept };
  });

  const javaPoints = provinces
    .filter(({ id }) => JAVA_PROVINCE_IDS.includes(id))
    .flatMap(({ rings }) => rings.flat());

  return {
    attribution:
      "Batas provinsi: geoBoundaries gbOpen IDN ADM1 (2017), dari © kontributor OpenStreetMap, lisensi ODbL 1.0.",
    views: {
      indonesia: `0 0 ${MAP_WIDTH} ${Math.ceil((geoBounds.maxY - geoBounds.minY) * scale)}`,
      java: viewBoxOf(boundsOf(javaPoints)),
    },
    provinces: provinces.map(({ id, name, rings }) => ({
      id,
      name,
      d: rings.map(ringToPath).join(""),
    })),
  };
}

if (import.meta.main) {
  const [inputPath] = process.argv.slice(2);
  if (!inputPath) throw new Error("Berikan path file GeoJSON geoBoundaries.");
  const { features } = JSON.parse(readFileSync(inputPath, "utf8")) as {
    features: Feature[];
  };
  writeFileSync(OUTPUT_PATH, JSON.stringify(buildMap(features)));
}
