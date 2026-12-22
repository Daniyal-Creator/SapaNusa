export type TranscriptSegment = { avg_logprob: number; no_speech_prob: number };

// Ambang bawaan Whisper sendiri untuk menganggap potongan audio sebagai diam atau tebakan.
// shortcut: belum dikalibrasi dengan suara manusia; ukur dengan rekaman pelajar sebelum penjurian.
const MIN_AVERAGE_LOG_PROBABILITY = -1;
const MAX_NO_SPEECH_PROBABILITY = 0.6;

function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

// Ucapan Kurang Jelas tidak dikoreksi, agar kata yang diucapkan dengan benar tidak disalahkan (ADR 0008).
export function isUnclearSpeech(
  transcript: string,
  segments: TranscriptSegment[],
): boolean {
  if (transcript.trim() === "" || segments.length === 0) return true;
  return (
    average(segments.map(({ no_speech_prob }) => no_speech_prob)) >
      MAX_NO_SPEECH_PROBABILITY ||
    average(segments.map(({ avg_logprob }) => avg_logprob)) <
      MIN_AVERAGE_LOG_PROBABILITY
  );
}
