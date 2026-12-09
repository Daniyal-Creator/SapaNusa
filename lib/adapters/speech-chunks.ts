import { measureRms } from "@/lib/speech/mic-level";
import {
  decideChunk,
  startChunk,
  trackVoice,
  type ChunkState,
} from "@/lib/speech/speech-chunks";

const SAMPLE_MS = 100;
// Di atas derau ruangan biasa, di bawah suara bicara pelan.
const VOICE_RMS = 0.02;

export type SpeechChunkHandlers = {
  onChunk: (audio: Blob) => void;
  onSpeakingChange: (isSpeaking: boolean) => void;
};

export type SpeechChunker = {
  setPaused: (isPaused: boolean) => void;
  stop: () => void;
};

// Merekam mikrofon pemain sendiri, terpisah dari LiveKit, lalu mengirim satu potongan per giliran bicara.
export function startSpeechChunks(
  stream: MediaStream,
  { onChunk, onSpeakingChange }: SpeechChunkHandlers,
): SpeechChunker {
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Uint8Array(analyser.fftSize);
  // Konteks yang dibuat di luar klik bisa mulai tertahan; pemain sudah mengklik di Room sebelumnya.
  void context.resume();

  let state: ChunkState = startChunk(Date.now());
  let isPaused = false;
  let isSpeaking = false;

  function setSpeaking(next: boolean) {
    if (next === isSpeaking) return;
    isSpeaking = next;
    onSpeakingChange(next);
  }

  function beginChunk() {
    const parts: Blob[] = [];
    const current = new MediaRecorder(stream);
    current.ondataavailable = (event) => parts.push(event.data);
    state = startChunk(Date.now());
    current.start();
    return (shouldSend: boolean) => {
      current.onstop = () => {
        if (shouldSend) onChunk(new Blob(parts, { type: current.mimeType }));
      };
      current.stop();
    };
  }

  // Menutup potongan yang sedang direkam; null saat mikrofon dijeda.
  let finishChunk: ((shouldSend: boolean) => void) | null = beginChunk();

  function endChunk(shouldSend: boolean) {
    finishChunk?.(shouldSend);
    finishChunk = null;
  }

  const intervalId = setInterval(() => {
    if (!finishChunk) return;
    const now = Date.now();
    const isVoice = measureRms(analyser, samples) >= VOICE_RMS;
    state = trackVoice(state, { isVoice, now, sampleMs: SAMPLE_MS });
    setSpeaking(isVoice);

    const decision = decideChunk(state, now);
    if (decision === "keep") return;
    endChunk(decision === "send");
    finishChunk = beginChunk();
  }, SAMPLE_MS);

  return {
    // Mikrofon dimatikan: potongan yang sedang direkam dibuang, bukan dikirim.
    setPaused(next) {
      if (next === isPaused) return;
      isPaused = next;
      if (next) {
        endChunk(false);
        setSpeaking(false);
      } else {
        finishChunk = beginChunk();
      }
    },
    stop() {
      clearInterval(intervalId);
      endChunk(false);
      stream.getTracks().forEach((track) => track.stop());
      void context.close();
    },
  };
}
