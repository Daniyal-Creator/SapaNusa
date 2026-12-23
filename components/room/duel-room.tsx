"use client";

import { useState, type ReactNode } from "react";
import { DuelMatch, type DuelPlayer } from "@/components/duel/duel-match";
import { playAgainstPracticeBot } from "@/app/main/adu-kosakata/[code]/actions";
import { useLobby } from "@/hooks/use-lobby";
import { BOT_PLAYER_ID } from "@/lib/game/bot";
import { getLanguageOutfit } from "@/lib/game/lobby-mascot";
import { ROOM_PATHS } from "@/lib/game/room";
import type { LanguageCode } from "@/lib/languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";
import { RoomLobby } from "./room-lobby";

type DuelRoomProps = {
  roomCode: string;
  languageCode: LanguageCode;
  player: DuelPlayer;
  invite?: ReactNode;
  outfit: NusaOutfit;
  isHost: boolean;
};

export function DuelRoom({
  roomCode,
  languageCode,
  player,
  invite,
  outfit,
  isHost,
}: DuelRoomProps) {
  const self = {
    id: player.id,
    name: player.name,
    level: player.level,
    outfit,
  };
  const lobby = useLobby({ roomCode, self });
  const [opponent, setOpponent] = useState<
    (DuelPlayer & { outfit: NusaOutfit }) | null
  >(null);

  // Lawan dikunci saat pertandingan dimulai, agar pertandingan tetap tampil walau lawan sempat terputus.
  if (!opponent && lobby.isEveryoneReady && lobby.opponent) {
    const { id, name, level, outfit: opponentOutfit } = lobby.opponent;
    setOpponent({ id, name, level, isBot: false, outfit: opponentOutfit });
  }

  function playAgainstBot() {
    void playAgainstPracticeBot(roomCode).then(
      (isSwitched) =>
        isSwitched &&
        setOpponent({
          id: BOT_PLAYER_ID,
          name: UI_TEXT.duel.practiceBotName,
          level: player.level,
          isBot: true,
          outfit: getLanguageOutfit(languageCode),
        }),
    );
  }

  if (opponent) {
    return (
      <DuelMatch
        roomCode={roomCode}
        languageCode={languageCode}
        player={player}
        opponent={opponent}
        playerOutfit={outfit}
        opponentOutfit={opponent.outfit}
        listenForEvents={lobby.listenForEvents}
        isOpponentConnected={
          opponent.isBot || lobby.opponent?.id === opponent.id
        }
      />
    );
  }

  return (
    <RoomLobby
      tourContext="duel-lobby"
      tourOutfit={languageCode}
      languageCode={languageCode}
      roomCode={roomCode}
      invitePath={ROOM_PATHS.duel(roomCode)}
      self={self}
      lobby={lobby}
      isHost={isHost}
      invite={invite}
      onStartWithBot={playAgainstBot}
      backHref="/main"
    />
  );
}
