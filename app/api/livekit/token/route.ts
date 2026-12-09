import { z } from "zod";
import { ApiError, jsonData, respondWith } from "@/lib/api-response";
import { requireApiUserId } from "@/lib/auth";
import { getLearner } from "@/lib/db/learning";
import { requirePairSessionRoom } from "@/lib/db/roleplay-transcripts";
import { createCallToken } from "@/lib/livekit/call-token";

const tokenRequestSchema = z.object({ roomCode: z.string().min(1) });

// Token panggilan suara hanya dibuat untuk pemain Room Ruang Peran itu.
export async function POST(request: Request) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    const body = tokenRequestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!body.success) throw new ApiError("invalid-request");

    const { roomCode } = body.data;
    await requirePairSessionRoom(roomCode, userId);
    const { nickname } = await getLearner();
    return jsonData(
      await createCallToken({ roomCode, userId, name: nickname }),
    );
  });
}
