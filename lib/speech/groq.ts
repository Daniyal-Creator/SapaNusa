import { z } from "zod";
import { readEnv } from "@/lib/env";
import type { LanguageCode } from "@/lib/languages";
import { isUnclearSpeech } from "./speech-clarity";

// Whisper di Groq mendukung Jawa dan Sunda dan menjawab dalam waktu kurang dari satu detik (ADR 0004).
const GROQ_TRANSCRIPTION_URL =
  "https://api.groq.com/openai/v1/audio/transcriptions";
const TRANSCRIPTION_MODEL = "whisper-large-v3-turbo";
// Groq menghitung kuota per model, jadi model ini masih bisa dipakai saat kuota model utama habis (ADR 0004).
const FALLBACK_TRANSCRIPTION_MODEL = "whisper-large-v3";
const TOO_MANY_REQUESTS_STATUS = 429;
// Groq memakai kode ISO 639-1 "jv" untuk Jawa, berbeda dari "jw" milik Deepgram.
const WHISPER_LANGUAGE: Record<LanguageCode, string> = { jv: "jv", su: "su" };
// Groq mengenali format audio dari ekstensi nama berkas.
const FILE_EXTENSIONS: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
};
const FALLBACK_EXTENSION = "webm";

// verbose_json membawa tingkat keyakinan per segmen untuk mengenali Ucapan Kurang Jelas.
const transcriptionResponseSchema = z.object({
  text: z.string(),
  segments: z
    .array(z.object({ avg_logprob: z.number(), no_speech_prob: z.number() }))
    .default([]),
});

export type Transcription = { transcript: string; isUnclear: boolean };

export class TranscriptionError extends Error {}

type TranscriptionRequest = {
  audio: Blob;
  languageCode: LanguageCode;
  // Kalimat atau kosakata yang kemungkinan diucapkan, agar ejaan bahasa daerah dikenali.
  hint?: string;
};

function fileNameFor(audio: Blob): string {
  const mimeType = audio.type.split(";")[0];
  return `ucapan.${FILE_EXTENSIONS[mimeType] ?? FALLBACK_EXTENSION}`;
}

function requestTranscription(
  model: string,
  { audio, languageCode, hint }: TranscriptionRequest,
): Promise<Response> {
  const form = new FormData();
  form.append("file", audio, fileNameFor(audio));
  form.append("model", model);
  form.append("language", WHISPER_LANGUAGE[languageCode]);
  form.append("temperature", "0");
  form.append("response_format", "verbose_json");
  if (hint) form.append("prompt", hint);

  return fetch(GROQ_TRANSCRIPTION_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${readEnv("GROQ_API_KEY")}` },
    body: form,
  });
}

export async function transcribeWithGroq(
  request: TranscriptionRequest,
): Promise<Transcription> {
  let response = await requestTranscription(TRANSCRIPTION_MODEL, request);
  if (response.status === TOO_MANY_REQUESTS_STATUS) {
    response = await requestTranscription(
      FALLBACK_TRANSCRIPTION_MODEL,
      request,
    );
  }
  if (!response.ok) {
    throw new TranscriptionError(`Groq menjawab ${response.status}.`);
  }

  const parsed = transcriptionResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new TranscriptionError("Bentuk jawaban Groq tidak dikenali.");
  }
  const transcript = parsed.data.text.trim();
  return {
    transcript,
    isUnclear: isUnclearSpeech(transcript, parsed.data.segments),
  };
}
