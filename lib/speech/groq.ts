import { z } from "zod";
import { readEnv } from "@/lib/env";
import type { LanguageCode } from "@/lib/languages";

// Whisper di Groq mendukung Jawa dan Sunda dan menjawab dalam waktu kurang dari satu detik (ADR 0004).
const GROQ_TRANSCRIPTION_URL =
  "https://api.groq.com/openai/v1/audio/transcriptions";
const TRANSCRIPTION_MODEL = "whisper-large-v3-turbo";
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

const transcriptionResponseSchema = z.object({ text: z.string() });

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

export async function transcribeWithGroq({
  audio,
  languageCode,
  hint,
}: TranscriptionRequest): Promise<string> {
  const form = new FormData();
  form.append("file", audio, fileNameFor(audio));
  form.append("model", TRANSCRIPTION_MODEL);
  form.append("language", WHISPER_LANGUAGE[languageCode]);
  form.append("temperature", "0");
  if (hint) form.append("prompt", hint);

  const response = await fetch(GROQ_TRANSCRIPTION_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${readEnv("GROQ_API_KEY")}` },
    body: form,
  });
  if (!response.ok) {
    throw new TranscriptionError(`Groq menjawab ${response.status}.`);
  }

  const parsed = transcriptionResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new TranscriptionError("Bentuk jawaban Groq tidak dikenali.");
  }
  return parsed.data.text.trim();
}
