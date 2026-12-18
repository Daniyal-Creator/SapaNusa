import { listFriends } from "@/lib/db/friends";
import { isLanguageGroupMember } from "@/lib/db/language-groups";
import type { Room } from "@/lib/game/room";
import { GLOBAL_BOARD, type BoardKey } from "@/lib/play-board";
import { canInviteToRoomNow } from "@/lib/play-invite";
import { InviteButton } from "./invite-button";

type RoomInviteProps = { room: Room; learnerId: string };

/** Tombol Ajak untuk Ruang Tunggu, hanya bila Akun ini boleh mengajak ke Room tersebut. */
export async function RoomInvite({ room, learnerId }: RoomInviteProps) {
  if (!canInviteToRoomNow(room, learnerId)) return null;
  const [friends, isGroupMember] = await Promise.all([
    listFriends(learnerId),
    isLanguageGroupMember(learnerId, room.languageCode),
  ]);
  // Kartu hanya boleh ke Grup Bahasa yang bahasanya sama dan diikuti pembuat Room, serta ke Papan Global.
  const boards: BoardKey[] = isGroupMember
    ? [room.languageCode, GLOBAL_BOARD]
    : [GLOBAL_BOARD];
  return (
    <InviteButton
      roomCode={room.code}
      languageCode={room.languageCode}
      friends={friends}
      boards={boards}
    />
  );
}
