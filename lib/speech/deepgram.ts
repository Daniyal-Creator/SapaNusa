import { readEnv } from "@/lib/env";
import type { NusaVoice } from "@/lib/nusa-voice";
import { endWithSentencePunctuation } from "./speech-text";

// Deepgram hanya dipakai untuk suara Nusa. Flux TTS belum punya suara Jawa dan Sunda,
// jadi suara Bahasa Indonesia yang membacakannya (ADR 0003).
const DEEPGRAM_SPEAK_URL = "https://api.deepgram.com/v2/speak";
const SPEECH_LANGUAGE = "id";
// Sedikit lebih hidup dari nada bawaan Flux yang datar; dipilih setelah membandingkan -2 sampai 2 (beta, nilai bukan 0 bisa sesekali salah ucap).
const NUSA_EXPRESSIVITY = 1;

export class SpeechSynthesisError extends Error {}

type SynthesisRequest = { text: string; voice: NusaVoice; speed: number };

// Teks menjadi aliran audio MP3 (format bawaan Flux) dengan suara Nusa pilihan pengguna, diteruskan tanpa ditunggu utuh.
export async function synthesizeWithDeepgram({
  text,
  voice,
  speed,
}: SynthesisRequest): Promise<ReadableStream<Uint8Array>> {
  const query = new URLSearchParams({
    model: `flux-${voice}-${SPEECH_LANGUAGE}`,
    speed: String(speed),
    expressivity: String(NUSA_EXPRESSIVITY),
  });
  const response = await fetch(`${DEEPGRAM_SPEAK_URL}?${query}`, {
    method: "POST",
    headers: {
      Authorization: `Token ${readEnv("DEEPGRAM_API_KEY")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text: endWithSentencePunctuation(text) }),
  });
  if (!response.ok || !response.body) {
    throw new SpeechSynthesisError(`Deepgram menjawab ${response.status}.`);
  }
  return response.body;
}
