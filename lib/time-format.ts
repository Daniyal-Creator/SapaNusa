const MS_PER_SECOND = 1_000;
const SECONDS_PER_MINUTE = 60;

/** Durasi sebagai m:ss, misalnya 2:05. */
export function formatMinutesSeconds(durationMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(durationMs / MS_PER_SECOND));
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = String(totalSeconds % SECONDS_PER_MINUTE).padStart(2, "0");
  return `${minutes}:${seconds}`;
}
