"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CardPicker } from "@/components/roleplay/card-picker";
import { buttonClassName } from "@/components/ui/button";
import { useLobby } from "@/hooks/use-lobby";
import type { LobbyMember } from "@/lib/adapters/realtime";
import { ROOM_PATHS } from "@/lib/game/room";
import type { LanguageCode } from "@/lib/languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { RoomLobby } from "./room-lobby";

type RoleplayRoomProps = {
  roomCode: string;
  languageCode: LanguageCode;
  player: Omit<LobbyMember, "isReady">;
  invite?: ReactNode;
};

export function RoleplayRoom({
  roomCode,
  languageCode,
  player,
  invite,
}: RoleplayRoomProps) {
  const lobby = useLobby({ roomCode, self: player });
  const [isPickingCard, setIsPickingCard] = useState(false);

  // Pemilihan kartu dikunci saat keduanya siap, agar tidak kembali ke lobby bila presence lawan sempat berkedip.
  if (!isPickingCard && lobby.isEveryoneReady) setIsPickingCard(true);

  if (isPickingCard) {
    return (
      <CardPicker roomCode={roomCode} listenForEvents={lobby.listenForEvents} />
    );
  }

  return (
    <RoomLobby
      roomCode={roomCode}
      invitePath={ROOM_PATHS.roleplay(roomCode)}
      selfName={player.name}
      isSelfReady={lobby.isSelfReady}
      opponent={lobby.opponent}
      onToggleReady={lobby.toggleReady}
      invite={invite}
      alternative={
        <>
          <p className="text-sm text-muted">{UI_TEXT.room.orPracticeSolo}</p>
          <Link
            href={`/main/ruang-peran/solo?${LANGUAGE_PARAM}=${languageCode}`}
            className={buttonClassName("secondary")}
          >
            {UI_TEXT.room.practiceSolo}
          </Link>
        </>
      }
    />
  );
}
