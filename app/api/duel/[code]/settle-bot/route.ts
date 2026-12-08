import { jsonData, respondWith } from "@/lib/api-response";
import { requireApiUserId } from "@/lib/auth";
import { settleDuelBot } from "@/lib/db/duel";

// Perangkat pemain memanggil ini pada waktu rencana Bot Latihan; event bot dikembalikan langsung tanpa Realtime.
export async function POST(
  _request: Request,
  { params }: RouteContext<"/api/duel/[code]/settle-bot">,
) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    const { code } = await params;
    return jsonData({ events: await settleDuelBot(code, userId) });
  });
}
