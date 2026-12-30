import {
  takeCompleteLines,
  tutorTurnEventSchema,
  type SpokenLine,
  type TutorTurnOutput,
} from "@/lib/tutor/tutor-turn";
import {
  MAX_HISTORY_TURNS,
  type TutorTurn,
  type TutorTurnRequest,
} from "@/lib/validators/tutor";
import { ApiRequestError } from "./api-client";

export type { TutorTurn };

export function recentHistory(history: TutorTurn[]): TutorTurn[] {
  return history.slice(-MAX_HISTORY_TURNS);
}

const JSON_HEADERS = { "Content-Type": "application/json" };

export type NusaTurnAsker = (
  request: TutorTurnRequest,
  onLine: (line: SpokenLine) => void,
) => Promise<TutorTurnOutput>;

// Giliran Nusa dibaca per baris NDJSON: setiap kalimat diteruskan begitu tiba, hasil lengkap dikembalikan di akhir.
export const askNusa: NusaTurnAsker = async (request, onLine) => {
  const response = await fetch("/api/ai/tutor-turn", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(request),
  });
  if (!response.ok || !response.body) {
    throw new ApiRequestError(String(response.status));
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    const { lines, rest } = takeCompleteLines(buffer + part.value);
    buffer = rest;
    for (const line of lines) {
      const event = tutorTurnEventSchema.parse(JSON.parse(line));
      if (event.type === "error") throw new ApiRequestError("service-failed");
      if (event.type === "line") onLine(event.line);
      if (event.type === "result") return event.output;
    }
  }
  throw new ApiRequestError("empty-reply");
};
