import { readEnv } from "@/lib/env";
import type { NusaVoice } from "@/lib/nusa-voice";
import { endWithSentencePunctuation } from "./speech-text";

// Deepgram hanya dipakai untuk suara Nusa. Flux TTS belum punya suara Jawa dan Sunda,
// jadi suara Bahasa Indonesia yang membacakannya (ADR 0003).
const DEEPGRAM_SPEAK_URL = "https://api.deepgram.com/v2/speak";
const SPEECH_LANGUAGE = "id";

export class SpeechSynthesisError extends Error {}

type SynthesisRequest = { text: string; voice: NusaVoice; speed: number };

// Teks menjadi audio MP3 (format bawaan Flux) dengan suara Nusa pilihan pengguna.
export async function synthesizeWithDeepgram({
  text,
  voice,
  speed,
}: SynthesisRequest): Promise<ArrayBuffer> {
  const query = new URLSearchParams({
    model: `flux-${voice}-${SPEECH_LANGUAGE}`,
    speed: String(speed),
  });
  const response = await fetch(`${DEEPGRAM_SPEAK_URL}?${query}`, {
    method: "POST",
    headers: {
      Authorization: `Token ${readEnv("DEEPGRAM_API_KEY")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text: endWithSentencePunctuation(text) }),
  });
  if (!response.ok) {
    throw new SpeechSynthesisError(`Deepgram menjawab ${response.status}.`);
  }
  return response.arrayBuffer();
}
