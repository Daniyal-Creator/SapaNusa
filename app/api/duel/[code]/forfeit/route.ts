import { jsonData, respondWith } from "@/lib/api-response";
import { requireApiUserId } from "@/lib/auth";
import { forfeitDuelOpponent } from "@/lib/db/duel";
import { broadcastToRoom } from "@/lib/realtime/broadcast";

// Pemain yang tersisa mengklaim menang setelah lawannya terputus lebih dari 15 detik.
export async function POST(
  _request: Request,
  { params }: RouteContext<"/api/duel/[code]/forfeit">,
) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    const { code } = await params;
    const { response, events } = await forfeitDuelOpponent(code, userId);
    await broadcastToRoom(code, events);
    return jsonData(response);
  });
}
