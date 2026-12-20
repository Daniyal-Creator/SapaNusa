import { MIN_VOICED_MS } from "./speech-chunks";

// Ketukan sesingkat ini biasanya tidak disengaja, jadi pelajar diberi petunjuk untuk menahan tombol.
export const MIN_HOLD_MS = 400;

export type RecordingDecision = "send" | "too-short" | "unclear";

// Rekaman nyaris tanpa suara tidak dikirim: Whisper mengarang kalimat dari petunjuk bila hanya mendengar derau.
export function judgeRecording({
  durationMs,
  voicedMs,
}: {
  durationMs: number;
  voicedMs: number;
}): RecordingDecision {
  if (durationMs < MIN_HOLD_MS) return "too-short";
  return voicedMs < MIN_VOICED_MS ? "unclear" : "send";
}
