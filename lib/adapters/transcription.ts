import { z } from "zod";
import type { LanguageCode } from "@/lib/languages";
import { requestApi } from "./api-client";

export type TranscriptionRequest = {
  audio: Blob;
  languageCode: LanguageCode;
  // Kalimat atau kosakata yang kemungkinan diucapkan, agar ejaan bahasa daerah dikenali.
  hint?: string;
};

const transcriptionSchema = z.object({
  transcript: z.string(),
  isUnclear: z.boolean(),
});
export type Transcription = z.infer<typeof transcriptionSchema>;

// Audio masuk, teks hasil dengar Whisper (Groq) beserta tanda Ucapan Kurang Jelas keluar.
export type Transcriber = (
  request: TranscriptionRequest,
) => Promise<Transcription>;

export const transcribeAudio: Transcriber = async ({
  audio,
  languageCode,
  hint,
}) => {
  const form = new FormData();
  form.append("audio", audio);
  form.append("lang", languageCode);
  if (hint) form.append("hint", hint);

  return requestApi(
    "/api/transcribe",
    { method: "POST", body: form },
    transcriptionSchema,
  );
};
