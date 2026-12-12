export const SCROLL_POSES = ["idle", "falling", "climbing"] as const;
export type ScrollPose = (typeof SCROLL_POSES)[number];

// Geseran sekecil ini dianggap getaran trackpad, bukan arah scroll baru.
const MIN_SCROLL_DELTA_PX = 2;

export function getScrollProgress(
  scrollY: number,
  scrollHeight: number,
  viewportHeight: number,
): number {
  const maxScroll = scrollHeight - viewportHeight;
  if (maxScroll <= 0) return 0;
  return Math.min(Math.max(scrollY / maxScroll, 0), 1);
}

export function getPoseForScroll(
  previousY: number,
  currentY: number,
): ScrollPose | null {
  const delta = currentY - previousY;
  if (Math.abs(delta) < MIN_SCROLL_DELTA_PX) return null;
  return delta > 0 ? "falling" : "climbing";
}

// Jarak di bawah ini dianggap sudah sampai, supaya animasi berhenti dan tidak menghabiskan frame.
const SETTLE_THRESHOLD = 0.0005;

// Mendekatkan posisi Nusa ke posisi scroll sedikit demi sedikit tiap frame agar gerakannya halus.
export function easeTowards(
  current: number,
  target: number,
  smoothing: number,
): number {
  const next = current + (target - current) * smoothing;
  return Math.abs(target - next) < SETTLE_THRESHOLD ? target : next;
}

// Mengubah posisi atas Nusa di rel menjadi posisi scroll halaman, seperti thumb scrollbar biasa.
export function getScrollYForThumb(
  thumbTop: number,
  railTop: number,
  railHeight: number,
  thumbHeight: number,
  maxScroll: number,
): number {
  const travel = railHeight - thumbHeight;
  if (travel <= 0 || maxScroll <= 0) return 0;
  const progress = Math.min(Math.max((thumbTop - railTop) / travel, 0), 1);
  return progress * maxScroll;
}
