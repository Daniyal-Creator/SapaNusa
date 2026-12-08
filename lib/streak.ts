const DAY_MS = 24 * 60 * 60 * 1000;
// WIB (UTC+7) tidak memakai musim panas, jadi selisihnya tetap.
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

function toWibDayNumber(time: Date) {
  return Math.floor((time.getTime() + WIB_OFFSET_MS) / DAY_MS);
}

// Hari Beruntun: hari WIB berturut-turut dengan XP, berakhir hari ini atau kemarin (hari ini belum tentu sudah belajar).
export function countStreakDays(activityTimes: Date[], now: Date): number {
  const activeDays = new Set(activityTimes.map(toWibDayNumber));
  const today = toWibDayNumber(now);
  let day = activeDays.has(today) ? today : today - 1;
  let streak = 0;

  while (activeDays.has(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}
