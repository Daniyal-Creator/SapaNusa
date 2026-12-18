const MS_PER_SECOND = 1_000;
const SECONDS_PER_MINUTE = 60;

/** Durasi sebagai m:ss, misalnya 2:05. */
export function formatMinutesSeconds(durationMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(durationMs / MS_PER_SECOND));
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = String(totalSeconds % SECONDS_PER_MINUTE).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

// Zona waktu tetap WIB, sama seperti Hari Beruntun, agar jam di server dan browser selalu sama.
const CLOCK_FORMAT = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

/** Jam dan menit dalam WIB, misalnya 12.29. */
export function formatClockTime(timestamp: number): string {
  return CLOCK_FORMAT.format(timestamp);
}
