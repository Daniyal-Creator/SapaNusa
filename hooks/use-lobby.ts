import { useEffect, useState } from "react";
import {
  joinRoomChannel,
  type LobbyIdentity,
  type LobbyMember,
} from "@/lib/adapters/realtime";

type UseLobbyOptions = {
  roomCode: string;
  self: LobbyIdentity;
};

export function useLobby({ roomCode, self }: UseLobbyOptions) {
  const [channel] = useState(() => joinRoomChannel(roomCode, self));
  const [members, setMembers] = useState<LobbyMember[]>([]);
  const [isSelfReady, setIsSelfReady] = useState(false);

  useEffect(() => channel.subscribe(setMembers), [channel]);

  function toggleReady() {
    channel.setReady(!isSelfReady);
    setIsSelfReady(!isSelfReady);
  }

  // Adu Kosakata hanya untuk dua pemain, jadi cukup pemain lain pertama.
  const opponent = members[0] ?? null;

  return {
    opponent,
    isSelfReady,
    isEveryoneReady: isSelfReady && !!opponent?.isReady,
    toggleReady,
    listenForEvents: channel.listenForEvents,
  };
}

export type Lobby = ReturnType<typeof useLobby>;
