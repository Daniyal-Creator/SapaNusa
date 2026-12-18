export const TIMES_OF_DAY = ["dawn", "day", "dusk", "night"] as const;
export type TimeOfDay = (typeof TIMES_OF_DAY)[number];

// Matahari di Indonesia terbit sekitar pukul 05.45 dan terbenam sekitar 17.45 hampir sepanjang tahun,
// jadi batas jamnya cukup tetap.
const DAWN_START_HOUR = 5;
const DAY_START_HOUR = 7;
const DUSK_START_HOUR = 17;
const NIGHT_START_HOUR = 18;

export function getTimeOfDay(hour: number): TimeOfDay {
  if (hour >= NIGHT_START_HOUR || hour < DAWN_START_HOUR) return "night";
  if (hour < DAY_START_HOUR) return "dawn";
  if (hour < DUSK_START_HOUR) return "day";
  return "dusk";
}
