import type { LanguageCode } from "@/lib/languages";
import { correctionSchema, type Correction } from "@/lib/tutor/correction";
import type { TutorMode } from "@/lib/tutor/modes";
import { MAX_HISTORY_TURNS, type TutorTurn } from "@/lib/validators/tutor";
import { ApiRequestError, requestApi } from "./api-client";

export type { TutorTurn };

// Level tidak dikirim: server membacanya dari progres pengguna.
export type TutorReplyRequest = {
  mode: TutorMode;
  languageCode: LanguageCode;
  topic: string;
  history: TutorTurn[];
};

export type CorrectionRequest = {
  sentence: string;
  languageCode: LanguageCode;
};

export type TutorReplier = (
  request: TutorReplyRequest,
) => AsyncIterable<string>;
export type Corrector = (request: CorrectionRequest) => Promise<Correction>;

export function recentHistory(history: TutorTurn[]): TutorTurn[] {
  return history.slice(-MAX_HISTORY_TURNS);
}

const JSON_HEADERS = { "Content-Type": "application/json" };

// Balasan Nusa dialirkan per potongan teks dari /api/ai/chat (streamText).
export const replyFromTutor: TutorReplier = async function* (request) {
  const response = await fetch("/api/ai/chat", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(request),
  });
  if (!response.ok || !response.body) {
    throw new ApiRequestError(String(response.status));
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let hasText = false;
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    hasText ||= part.value.trim().length > 0;
    yield part.value;
  }
  // Model yang gagal di tengah jalan menutup aliran tanpa teks.
  if (!hasText) throw new ApiRequestError("empty-reply");
};

export const correctWithTutor: Corrector = (request) =>
  requestApi(
    "/api/ai/correct",
    { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(request) },
    correctionSchema,
  );
