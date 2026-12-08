import type { SpeechRequest } from "@/lib/validators/speech";
import { ApiRequestError } from "./api-client";

export type { SpeechRate, SpeechRequest } from "@/lib/validators/speech";

// Teks diputar sebagai suara Nusa; selesai saat audio berhenti, gagal bila server atau pemutar bermasalah.
export type SpeechSynthesizer = (request: SpeechRequest) => Promise<void>;

function playUntilEnded(audio: HTMLAudioElement): Promise<void> {
  return new Promise((resolve, reject) => {
    audio.addEventListener("ended", () => resolve(), { once: true });
    audio.addEventListener("error", () => reject(audio.error), { once: true });
    audio.play().catch(reject);
  });
}

export const speakWithNusaVoice: SpeechSynthesizer = async (request) => {
  const response = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!response.ok) throw new ApiRequestError(String(response.status));

  const audioUrl = URL.createObjectURL(await response.blob());
  try {
    await playUntilEnded(new Audio(audioUrl));
  } finally {
    URL.revokeObjectURL(audioUrl);
  }
};
