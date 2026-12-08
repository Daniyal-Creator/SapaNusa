import { z } from "zod";
import { ApiError, jsonData, respondWith } from "@/lib/api-response";
import { requireApiUserId } from "@/lib/auth";
import { answerDuelRound } from "@/lib/db/duel";
import { broadcastToRoom } from "@/lib/realtime/broadcast";

const answerSchema = z.object({
  round: z.int().min(1),
  optionIndex: z.int().min(0),
});

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/duel/[code]/answer">,
) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    const body = answerSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) throw new ApiError("invalid-request");

    const { code } = await params;
    const { round, optionIndex } = body.data;
    const { response, events } = await answerDuelRound(
      code,
      userId,
      round,
      optionIndex,
    );
    await broadcastToRoom(code, events);
    return jsonData(response);
  });
}
