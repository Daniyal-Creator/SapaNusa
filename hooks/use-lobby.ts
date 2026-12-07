import { useEffect, useState } from "react";
import {
  simulatedLobby,
  type LobbyJoiner,
  type LobbyMember,
} from "@/lib/adapters/realtime";

type UseLobbyOptions = {
  roomCode: string;
  self: Omit<LobbyMember, "isReady">;
  joinLobby?: LobbyJoiner;
};

export function useLobby({
  roomCode,
  self,
  joinLobby = simulatedLobby,
}: UseLobbyOptions) {
  const [channel] = useState(() => joinLobby(roomCode, self));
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
  };
}
