import { z } from "zod";
import {
  chunkResponseSchema,
  topicCheckSchema,
  type TopicCheck,
} from "@/lib/game/roleplay-session-events";
import type { RoleplayOutcome } from "@/lib/game/room";
import { requestApi } from "./api-client";

export type ChunkResponse = z.infer<typeof chunkResponseSchema>;

export async function sendSpeechChunk(
  roomCode: string,
  audio: Blob,
): Promise<ChunkResponse> {
  const form = new FormData();
  form.append("audio", audio);
  return requestApi(
    `/api/roleplay/${roomCode}/chunk`,
    { method: "POST", body: form },
    chunkResponseSchema,
  );
}

export type PairSessionResult = {
  outcome: RoleplayOutcome;
  warningCount: number;
};

export async function finishPairSession(
  roomCode: string,
  result: PairSessionResult,
): Promise<string> {
  const { reportPath } = await requestApi(
    `/api/roleplay/${roomCode}/finish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result),
    },
    z.object({ reportPath: z.string() }),
  );
  return reportPath;
}

export async function checkTopicOnServer(
  roomCode: string,
  lines: string[],
): Promise<TopicCheck> {
  return requestApi(
    "/api/ai/topic-check",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomCode, lines }),
    },
    topicCheckSchema,
  );
}
