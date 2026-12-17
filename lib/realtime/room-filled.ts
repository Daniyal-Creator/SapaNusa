import { listInviteRecipients } from "@/lib/db/play-invites";
import { ROOM_FILLED_EVENT } from "@/lib/play-invite";
import { broadcast } from "./broadcast";
import { accountTopic } from "./topics";

/** Mengabarkan penerima Ajakan Main bahwa Room sudah terisi, agar kartunya berubah menjadi Penuh. */
export async function announceRoomFilled(roomCode: string): Promise<void> {
  const recipientIds = await listInviteRecipients(roomCode);
  await Promise.all(
    recipientIds.map((recipientId) =>
      broadcast(accountTopic(recipientId), [
        { name: ROOM_FILLED_EVENT, payload: { roomCode } },
      ]),
    ),
  );
}
