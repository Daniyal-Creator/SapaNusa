import { listInviteAudience, type InviteDelivery } from "@/lib/db/play-invites";
import {
  BOARD_CHANGED_EVENT,
  boardTopic,
  type BoardKey,
} from "@/lib/play-board";
import { PLAY_INVITE_EVENT, ROOM_TAKEN_EVENT } from "@/lib/play-invite";
import { broadcast } from "./broadcast";
import { accountTopic } from "./topics";

export function announceBoardChanged(boardKey: BoardKey): Promise<boolean> {
  return broadcast(boardTopic(boardKey), [
    { name: BOARD_CHANGED_EVENT, payload: {} },
  ]);
}

/** Mengirim kartu Ajakan Main ke channel Akun setiap Teman penerima. */
export async function deliverInvites(
  deliveries: InviteDelivery[],
): Promise<void> {
  await Promise.all(
    deliveries.map(({ recipientId, card }) =>
      broadcast(accountTopic(recipientId), [
        { name: PLAY_INVITE_EVENT, payload: card },
      ]),
    ),
  );
}

/** Mengabarkan penerima dan papan Ajakan Main bahwa Room sudah terisi atau dimulai, agar kartunya berakhir. */
export async function announceRoomTaken(roomCode: string): Promise<void> {
  // Kabar ini pelengkap: gagal membaca penerima tidak boleh menggagalkan masuk atau mulainya Room.
  const audience = await listInviteAudience(roomCode).catch(() => null);
  if (!audience) return;
  await Promise.all([
    ...audience.recipientIds.map((recipientId) =>
      broadcast(accountTopic(recipientId), [
        { name: ROOM_TAKEN_EVENT, payload: { roomCode } },
      ]),
    ),
    ...audience.boardKeys.map(announceBoardChanged),
  ]);
}
