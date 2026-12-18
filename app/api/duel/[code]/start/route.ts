import { jsonData, respondWith } from "@/lib/api-response";
import { requireApiUserId } from "@/lib/auth";
import { startDuel } from "@/lib/db/duel";
import { broadcastToRoom } from "@/lib/realtime/broadcast";
import { announceRoomTaken } from "@/lib/realtime/play-invite-broadcasts";

export async function POST(
  _request: Request,
  { params }: RouteContext<"/api/duel/[code]/start">,
) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    const { code } = await params;
    const { response, events } = await startDuel(code, userId);
    await broadcastToRoom(code, events);
    // Kartu Ajakan Room ini berubah menjadi Sudah Dimulai.
    await announceRoomTaken(code);
    return jsonData(response);
  });
}
