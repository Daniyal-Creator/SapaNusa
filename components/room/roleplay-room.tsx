"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CardPicker } from "@/components/roleplay/card-picker";
import { useLobby } from "@/hooks/use-lobby";
import type { LobbyIdentity } from "@/lib/adapters/realtime";
import { ROOM_PATHS, soloRoleplayPath } from "@/lib/game/room";
import type { LanguageCode } from "@/lib/languages";
import { RoomLobby } from "./room-lobby";

type RoleplayRoomProps = {
  roomCode: string;
  languageCode: LanguageCode;
  player: LobbyIdentity;
  invite?: ReactNode;
  isHost: boolean;
};

export function RoleplayRoom({
  roomCode,
  languageCode,
  player,
  invite,
  isHost,
}: RoleplayRoomProps) {
  const router = useRouter();
  const lobby = useLobby({ roomCode, self: player });
  const [isPickingCard, setIsPickingCard] = useState(false);

  // Pemilihan kartu dikunci saat keduanya siap, agar tidak kembali ke lobby bila presence lawan sempat berkedip.
  if (!isPickingCard && lobby.isEveryoneReady) setIsPickingCard(true);

  if (isPickingCard) {
    return (
      <CardPicker
        learnerId={player.id}
        outfit={languageCode}
        roomCode={roomCode}
        listenForEvents={lobby.listenForEvents}
      />
    );
  }

  return (
    <RoomLobby
      tourContext="roleplay-lobby"
      tourOutfit={languageCode}
      languageCode={languageCode}
      roomCode={roomCode}
      invitePath={ROOM_PATHS.roleplay(roomCode)}
      self={player}
      lobby={lobby}
      isHost={isHost}
      invite={invite}
      onStartWithBot={() => router.push(soloRoleplayPath(languageCode))}
    />
  );
}
