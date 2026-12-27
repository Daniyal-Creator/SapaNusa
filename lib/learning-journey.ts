import {
  isArrivingFromPreviousUnit,
  type PendingLessonCompletion,
} from "@/components/learn/path-geometry";
import { getCurrentUnit, type PathUnit } from "@/lib/learning-path";

/** Media query Tailwind `lg`: mulai lebar ini Jalur Belajar tampil mendatar. */
export const WIDE_LAYOUT_QUERY = "(min-width: 64rem)";

type ResolveNusaUnitIdParams = {
  units: PathUnit[];
  /** Unit yang dipilih pengguna dengan mengklik pijakan di unit lain. */
  chosenUnitId: string | null;
  /** Unit dari Pelajaran yang baru saja diselesaikan, bila ada. */
  pendingUnitId: string | null;
};

/** Tentukan unit tempat Nusa berdiri: pilihan pengguna, unit pelajaran terakhir, lalu unit yang sedang berjalan. */
export function resolveNusaUnitId({
  units,
  chosenUnitId,
  pendingUnitId,
}: ResolveNusaUnitIdParams): string | null {
  const isReachable = (unitId: string | null) =>
    units.some((unit) => unit.id === unitId && unit.status !== "locked");

  if (isReachable(chosenUnitId)) return chosenUnitId;

  const currentUnit = getCurrentUnit(units);
  const pendingIndex = units.findIndex((unit) => unit.id === pendingUnitId);
  const isCrossingToCurrentUnit =
    pendingIndex !== -1 && units[pendingIndex + 1]?.id === currentUnit?.id;

  // Setelah lulus Tes Unit, Nusa ikut menyeberang ke unit baru, bukan tinggal di unit lama.
  if (isReachable(pendingUnitId) && !isCrossingToCurrentUnit) {
    return pendingUnitId;
  }
  return currentUnit?.id ?? null;
}

/** Unit yang baru terbuka karena Tes Unit sebelumnya baru lulus, selama animasinya belum diputar. */
export function findNewlyUnlockedUnitId(
  units: PathUnit[],
  pendingCompletion: PendingLessonCompletion | null,
): string | null {
  const unlockedUnit = units.find((unit, index) =>
    isArrivingFromPreviousUnit({
      unit,
      previousUnitId: getPreviousUnitId(units, index),
      pendingCompletion,
    }),
  );
  return unlockedUnit?.id ?? null;
}

export function getPreviousUnitId(
  units: PathUnit[],
  unitIndex: number,
): string | null {
  return units[unitIndex - 1]?.id ?? null;
}

/** Indeks unit yang pusatnya paling dekat dengan titik tengah layar. */
export function findNearestIndex(centers: number[], target: number): number {
  let nearestIndex = 0;
  centers.forEach((center, index) => {
    if (Math.abs(center - target) < Math.abs(centers[nearestIndex] - target)) {
      nearestIndex = index;
    }
  });
  return nearestIndex;
}

/** Geseran kanvas saat sebuah unit tampil penuh, yaitu tepat setelah ruang yang ditempati sidebar. */
export function getPanelScrollLeft(
  scroller: HTMLElement,
  panel: HTMLElement,
): number {
  return Math.max(0, panel.offsetLeft - getScrollPaddingLeft(scroller));
}

export function getScrollPaddingLeft(scroller: HTMLElement): number {
  return Number.parseFloat(getComputedStyle(scroller).scrollPaddingLeft) || 0;
}

export function clampUnitIndex(index: number, unitCount: number): number {
  return Math.min(Math.max(0, index), Math.max(0, unitCount - 1));
}

type ResolveActiveUnitIndexParams = {
  isWide: boolean;
  wideIndex: number;
  compactSelection: number | null;
  initialIndex: number;
  unitCount: number;
};

/** Tentukan indeks unit aktif: ikuti posisi geser di layar lebar, atau unit terpilih per tampilan di layar sempit. */
export function resolveActiveUnitIndex({
  isWide,
  wideIndex,
  compactSelection,
  initialIndex,
  unitCount,
}: ResolveActiveUnitIndexParams): number {
  const rawIndex = isWide ? wideIndex : (compactSelection ?? initialIndex);
  return clampUnitIndex(rawIndex, unitCount);
}

/** Seberapa jauh kanvas sudah digeser, 0 di awal sampai 1 di ujung, untuk paralaks latar. */
export function getScrollProgress(
  scrollOffset: number,
  maxScrollOffset: number,
): number {
  if (maxScrollOffset <= 0) return 0;
  return Math.min(Math.max(0, scrollOffset / maxScrollOffset), 1);
}

/** Progres paralaks di layar sempit: mengikuti urutan unit yang sedang tampil. */
export function getUnitProgress(unitIndex: number, unitCount: number): number {
  return unitCount > 1
    ? clampUnitIndex(unitIndex, unitCount) / (unitCount - 1)
    : 0;
}
