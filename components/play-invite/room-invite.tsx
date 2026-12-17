import { listFriends } from "@/lib/db/friends";
import type { Room } from "@/lib/game/room";
import { canInviteToRoomNow } from "@/lib/play-invite";
import { InviteButton } from "./invite-button";

type RoomInviteProps = { room: Room; learnerId: string };

/** Tombol Ajak untuk Ruang Tunggu, hanya bila Akun ini boleh mengajak ke Room tersebut. */
export async function RoomInvite({ room, learnerId }: RoomInviteProps) {
  if (!canInviteToRoomNow(room, learnerId)) return null;
  return (
    <InviteButton
      roomCode={room.code}
      languageCode={room.languageCode}
      friends={await listFriends(learnerId)}
    />
  );
}
