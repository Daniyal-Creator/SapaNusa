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

  // Busana dan Level berubah saat pembuat Room mengganti bahasa Ruang Peran.
  const { id, name, level, outfit } = self;
  useEffect(() => {
    channel.setIdentity({ id, name, level, outfit });
  }, [channel, id, name, level, outfit]);

  function toggleReady() {
    channel.setReady(!isSelfReady);
    setIsSelfReady(!isSelfReady);
  }

  // Adu Kosakata hanya untuk dua pemain, jadi cukup pemain lain pertama.
  const opponent = members[0] ?? null;

  function cancelReady() {
    if (!isSelfReady) return;
    channel.setReady(false);
    setIsSelfReady(false);
  }

  return {
    opponent,
    cancelReady,
    isSelfReady,
    isEveryoneReady: isSelfReady && !!opponent?.isReady,
    toggleReady,
    listenForEvents: channel.listenForEvents,
    setCardPick: channel.setCardPick,
  };
}

export type Lobby = ReturnType<typeof useLobby>;
