import { roomTopic } from "@/lib/game/room";
import { readEnv } from "@/lib/env";

export type RoomEvent = { name: string; payload: object };

// Semua event game dikirim server lewat REST Realtime dengan secret key ke channel private room:KODE (ADR 0002).
// Kegagalan tidak membatalkan aksi pemain: state sudah tersimpan, dan pemain lain menyusul lewat jawaban route berikutnya.
export async function broadcastToRoom(
  roomCode: string,
  events: RoomEvent[],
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
      body: JSON.stringify({
        messages: events.map(({ name, payload }) => ({
          topic: roomTopic(roomCode),
          event: name,
          payload,
          private: true,
        })),
      }),
    },
  ).catch(() => null);
  return response?.ok ?? false;
}
