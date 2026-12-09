import { z } from "zod";
import { checkTopic } from "@/lib/ai/topic-check";
import { ApiError, jsonData, respondWith } from "@/lib/api-response";
import { requireApiUserId } from "@/lib/auth";
import { requirePairSessionRoom } from "@/lib/db/roleplay-transcripts";
import { allowPaidServiceRequest } from "@/lib/rate-limit";
import {
  MAX_TOPIC_CHECK_LINES,
  MAX_TRANSCRIPT_LINE_CHARACTERS,
} from "@/lib/game/roleplay-session-events";

const topicCheckRequestSchema = z.object({
  roomCode: z.string().min(1),
  lines: z
    .array(z.string().trim().min(1).max(MAX_TRANSCRIPT_LINE_CHARACTERS))
    .min(1)
    .max(MAX_TOPIC_CHECK_LINES),
});

// Menilai apakah percakapan terakhir sesi berpasangan masih sesuai situasi kartu Room itu.
export async function POST(request: Request) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    if (!allowPaidServiceRequest(userId)) throw new ApiError("rate-limited");
    const body = topicCheckRequestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!body.success) throw new ApiError("invalid-request");

    const { roomCode, lines } = body.data;
    const { card } = await requirePairSessionRoom(roomCode, userId);
    const result = await checkTopic(card, lines).catch(() => {
      throw new ApiError("service-failed");
    });
    return jsonData(result);
  });
}
