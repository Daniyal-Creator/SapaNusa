import type { SpeechRequest } from "@/lib/validators/speech";
import { ApiRequestError } from "./api-client";

export type { SpeechRate, SpeechRequest } from "@/lib/validators/speech";

// Teks diputar sebagai suara Nusa; selesai saat audio berhenti, gagal bila server atau pemutar bermasalah.
// onPlaying dipanggil saat suara benar-benar mulai terdengar, karena menyiapkan suaranya butuh waktu.
export type SpeechSynthesizer = (
  request: SpeechRequest,
  onPlaying?: () => void,
) => Promise<void>;

const MP3_TYPE = "audio/mpeg";

export async function requestNusaVoice(
  request: SpeechRequest,
  signal?: AbortSignal,
): Promise<Response> {
  const response = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    signal,
  });
  if (!response.ok || !response.body) {
    throw new ApiRequestError(String(response.status));
  }
  return response;
}

function waitFor(target: EventTarget, eventName: string): Promise<void> {
  return new Promise((resolve) =>
    target.addEventListener(eventName, () => resolve(), { once: true }),
  );
}

function canStreamMp3(): boolean {
  return (
    typeof MediaSource !== "undefined" && MediaSource.isTypeSupported(MP3_TYPE)
  );
}

// Potongan MP3 dimasukkan ke MediaSource begitu tiba, jadi audio bisa diputar sebelum Deepgram selesai.
async function streamInto(
  source: MediaSource,
  body: ReadableStream<Uint8Array<ArrayBuffer>>,
): Promise<void> {
  await waitFor(source, "sourceopen");
  const buffer = source.addSourceBuffer(MP3_TYPE);
  const reader = body.getReader();
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    buffer.appendBuffer(part.value);
    await waitFor(buffer, "updateend");
  }
  if (source.readyState === "open") source.endOfStream();
}

function playUntilEnded(audio: HTMLAudioElement): Promise<void> {
  return new Promise((resolve, reject) => {
    audio.addEventListener("ended", () => resolve(), { once: true });
    audio.addEventListener("error", () => reject(audio.error), { once: true });
    audio.play().catch(reject);
  });
}

// Peramban tanpa MediaSource untuk MP3 (misalnya Safari di iPhone lama) menunggu audio utuh lebih dulu.
export async function playNusaVoice(
  response: Response,
  audio: HTMLAudioElement,
  onPlaying?: () => void,
): Promise<void> {
  const body = response.body;
  if (!body) throw new ApiRequestError("empty-audio");
  if (!canStreamMp3()) {
    audio.src = URL.createObjectURL(await response.blob());
  } else {
    const source = new MediaSource();
    audio.src = URL.createObjectURL(source);
    void streamInto(source, body).catch(() => {
      if (source.readyState === "open") source.endOfStream("network");
    });
  }
  const audioUrl = audio.src;
  if (onPlaying) audio.addEventListener("playing", onPlaying, { once: true });
  try {
    await playUntilEnded(audio);
  } finally {
    URL.revokeObjectURL(audioUrl);
  }
}

export const speakWithNusaVoice: SpeechSynthesizer = async (
  request,
  onPlaying,
) => playNusaVoice(await requestNusaVoice(request), new Audio(), onPlaying);
