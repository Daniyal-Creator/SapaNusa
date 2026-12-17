import { listInviteAudience } from "@/lib/db/play-invites";
import { BOARD_CHANGED_EVENT, boardTopic } from "@/lib/play-board";
import { ROOM_FILLED_EVENT } from "@/lib/play-invite";
import { broadcast } from "./broadcast";
import { accountTopic } from "./topics";

/** Mengabarkan penerima dan papan Ajakan Main bahwa Room sudah terisi, agar kartunya berubah menjadi Penuh. */
export async function announceRoomFilled(roomCode: string): Promise<void> {
  const { recipientIds, boardKeys } = await listInviteAudience(roomCode);
  await Promise.all([
    ...recipientIds.map((recipientId) =>
      broadcast(accountTopic(recipientId), [
        { name: ROOM_FILLED_EVENT, payload: { roomCode } },
      ]),
    ),
    ...boardKeys.map((boardKey) =>
      broadcast(boardTopic(boardKey), [
        { name: BOARD_CHANGED_EVENT, payload: {} },
      ]),
    ),
  ]);
}
