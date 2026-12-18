import { roomTopic } from "@/lib/game/room";
import { readEnv } from "@/lib/env";

export type RealtimeEvent = { name: string; payload: object };

// Siaran hanya pelengkap; Realtime yang lambat tidak boleh menahan aksi pemain lebih lama dari ini.
const BROADCAST_TIMEOUT_MS = 5_000;

// Semua event dikirim server lewat REST Realtime dengan secret key ke channel private (ADR 0002).
// Kegagalan tidak membatalkan aksi pemain: state sudah tersimpan, dan klien menyusul saat memuat data berikutnya.
export async function broadcast(
  topic: string,
  events: RealtimeEvent[],
): Promise<boolean> {
  if (events.length === 0) return true;
  const response = await fetch(
    `${readEnv("NEXT_PUBLIC_SUPABASE_URL")}/realtime/v1/api/broadcast`,
    {
      method: "POST",
      headers: {
        apikey: readEnv("SUPABASE_SECRET_KEY"),
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(BROADCAST_TIMEOUT_MS),
      body: JSON.stringify({
        messages: events.map(({ name, payload }) => ({
          topic,
          event: name,
          payload,
          private: true,
        })),
      }),
    },
  ).catch(() => null);
  return response?.ok ?? false;
}

export function broadcastToRoom(
  roomCode: string,
  events: RealtimeEvent[],
): Promise<boolean> {
  return broadcast(roomTopic(roomCode), events);
}
