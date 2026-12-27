import type { CssVariables } from "@/lib/css-variables";

/** Letak dan ukuran awan dalam persen dari kotak penutup unit. */
type CloudPlacement = { left: number; top: number; width: number };

export type CoverCloud = {
  id: string;
  style: CssVariables;
  isFlipped: boolean;
};

export const COVER_CLOUD_COUNT = 20;

type CloudGrid = {
  columns: number;
  rows: number;
  width: number;
  /** Jarak pusat awan terluar dari tepi penutup, supaya awannya tidak terpotong. */
  marginX: number;
  marginY: number;
};

// Jumlah awannya sama di kedua susunan: melebar di jalur mendatar, memanjang di jalur tegak.
const WIDE_GRID: CloudGrid = {
  columns: 5,
  rows: 4,
  width: 31,
  marginX: 17,
  marginY: 21,
};
const COMPACT_GRID: CloudGrid = {
  columns: 2,
  rows: 10,
  width: 78,
  marginX: 22,
  marginY: 10,
};

// Geseran kecil berulang supaya barisan awan tidak tampak seperti kisi yang kaku.
const LEFT_JITTERS = [-3, 4, 1, -4, 3, 0, -2] as const;
const TOP_JITTERS = [2, -3, 3, -1, -2, 1] as const;
const DRIFT_SECONDS = [9, 12, 10.5, 14] as const;

const COVER_CENTER = 50;
const RETREAT_DISTANCE = "9rem";
const RETREAT_STAGGER_MS = 90;
const RETREAT_STAGGER_STEPS = 6;

/** Letak satu awan di susunan berbaris; tiap baris digeser bergantian agar saling menutup celah. */
export function getCloudPlacement(
  index: number,
  { columns, rows, width, marginX, marginY }: CloudGrid,
): CloudPlacement {
  const row = Math.floor(index / columns);
  const column = index % columns;
  const columnGap = (100 - marginX * 2) / (columns - 1);
  const rowGap = (100 - marginY * 2) / (rows - 1);
  const rowShift = (row % 2 === 0 ? -1 : 1) * (columnGap / 8);
  return {
    left:
      marginX +
      column * columnGap +
      rowShift +
      LEFT_JITTERS[index % LEFT_JITTERS.length],
    top: marginY + row * rowGap + TOP_JITTERS[index % TOP_JITTERS.length],
    width,
  };
}

/** Awan di kiri menyingkir ke kiri dan awan di kanan menyingkir ke kanan. */
export function getCloudRetreat({ left }: CloudPlacement): string {
  return left < COVER_CENTER ? `-${RETREAT_DISTANCE}` : RETREAT_DISTANCE;
}

export function buildCoverClouds(): CoverCloud[] {
  return Array.from({ length: COVER_CLOUD_COUNT }, (_, index) => {
    const compact = getCloudPlacement(index, COMPACT_GRID);
    const wide = getCloudPlacement(index, WIDE_GRID);
    return {
      id: `cloud-${index}`,
      isFlipped: index % 3 === 1,
      style: {
        "--compact-left": `${compact.left}%`,
        "--compact-top": `${compact.top}%`,
        "--compact-width": `${compact.width}%`,
        "--compact-retreat": getCloudRetreat(compact),
        "--wide-left": `${wide.left}%`,
        "--wide-top": `${wide.top}%`,
        "--wide-width": `${wide.width}%`,
        "--wide-retreat": getCloudRetreat(wide),
        "--retreat-delay": `${(index % RETREAT_STAGGER_STEPS) * RETREAT_STAGGER_MS}ms`,
        "--drift-duration": `${DRIFT_SECONDS[index % DRIFT_SECONDS.length]}s`,
      },
    };
  });
}
