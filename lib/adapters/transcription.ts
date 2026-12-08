import { z } from "zod";
import type { LanguageCode } from "@/lib/languages";
import { requestApi } from "./api-client";

export type TranscriptionRequest = {
  audio: Blob;
  languageCode: LanguageCode;
  // Kalimat atau kosakata yang kemungkinan diucapkan, agar ejaan bahasa daerah dikenali.
  hint?: string;
};

// Audio masuk, teks hasil dengar Whisper (Groq) keluar.
export type Transcriber = (request: TranscriptionRequest) => Promise<string>;

const transcriptSchema = z.object({ transcript: z.string() });

export const transcribeAudio: Transcriber = async ({
  audio,
  languageCode,
  hint,
}) => {
  const form = new FormData();
  form.append("audio", audio);
  form.append("lang", languageCode);
  if (hint) form.append("hint", hint);

  const { transcript } = await requestApi(
    "/api/transcribe",
    { method: "POST", body: form },
    transcriptSchema,
  );
  return transcript;
};
