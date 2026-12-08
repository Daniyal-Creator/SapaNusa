import { z } from "zod";
import { ApiError, jsonData, respondWith } from "@/lib/api-response";
import { requireApiUserId } from "@/lib/auth";
import { advanceDuel } from "@/lib/db/duel";
import { broadcastToRoom } from "@/lib/realtime/broadcast";

const advanceSchema = z.object({ finishedRound: z.int().min(1) });

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/duel/[code]/advance">,
) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    const body = advanceSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!body.success) throw new ApiError("invalid-request");

    const { code } = await params;
    const { response, events } = await advanceDuel(
      code,
      userId,
      body.data.finishedRound,
    );
    await broadcastToRoom(code, events);
    return jsonData(response);
  });
}
