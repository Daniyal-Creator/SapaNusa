// Potongan ucapan sesi berpasangan dipotong saat pemain berhenti bicara, atau paling lama 15 detik.
export const MAX_CHUNK_MS = 15_000;
export const PAUSE_AFTER_SPEECH_MS = 900;
// Bunyi sesaat seperti ketukan tidak dikirim, agar kuota transkripsi tidak habis untuk derau.
export const MIN_VOICED_MS = 300;

export type ChunkState = {
  startedAt: number;
  lastVoiceAt: number | null;
  voicedMs: number;
};

export type ChunkDecision = "keep" | "send" | "discard";

export function startChunk(now: number): ChunkState {
  return { startedAt: now, lastVoiceAt: null, voicedMs: 0 };
}

export function trackVoice(
  state: ChunkState,
  {
    isVoice,
    now,
    sampleMs,
  }: { isVoice: boolean; now: number; sampleMs: number },
): ChunkState {
  if (!isVoice) return state;
  return { ...state, lastVoiceAt: now, voicedMs: state.voicedMs + sampleMs };
}

export function decideChunk(state: ChunkState, now: number): ChunkDecision {
  const hasSpeech = state.voicedMs >= MIN_VOICED_MS;
  const hasPaused =
    state.lastVoiceAt !== null &&
    now - state.lastVoiceAt >= PAUSE_AFTER_SPEECH_MS;
  if (hasPaused) return hasSpeech ? "send" : "discard";
  if (now - state.startedAt >= MAX_CHUNK_MS) {
    return hasSpeech ? "send" : "discard";
  }
  return "keep";
}
