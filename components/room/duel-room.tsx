"use client";

import { Bot } from "lucide-react";
import { useState, type ReactNode } from "react";
import { DuelMatch, type DuelPlayer } from "@/components/duel/duel-match";
import { Button } from "@/components/ui/button";
import { playAgainstPracticeBot } from "@/app/main/adu-kosakata/[code]/actions";
import { useLobby } from "@/hooks/use-lobby";
import { BOT_PLAYER_ID } from "@/lib/game/bot";
import { ROOM_PATHS } from "@/lib/game/room";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { RoomLobby } from "./room-lobby";

type DuelRoomProps = {
  roomCode: string;
  languageCode: LanguageCode;
  player: DuelPlayer;
  invite?: ReactNode;
};

export function DuelRoom({
  roomCode,
  languageCode,
  player,
  invite,
}: DuelRoomProps) {
  const lobby = useLobby({ roomCode, self: player });
  const [opponent, setOpponent] = useState<DuelPlayer | null>(null);

  // Lawan dikunci saat pertandingan dimulai, agar pertandingan tetap tampil walau lawan sempat terputus.
  if (!opponent && lobby.isEveryoneReady && lobby.opponent) {
    setOpponent({ ...lobby.opponent, isBot: false });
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
        listenForEvents={lobby.listenForEvents}
        isOpponentConnected={
          opponent.isBot || lobby.opponent?.id === opponent.id
        }
      />
    );
  }

  return (
    <RoomLobby
      roomCode={roomCode}
      invitePath={ROOM_PATHS.duel(roomCode)}
      selfName={player.name}
      isSelfReady={lobby.isSelfReady}
      opponent={lobby.opponent}
      onToggleReady={lobby.toggleReady}
      invite={invite}
      alternative={
        <>
          <p className="text-sm text-muted">{UI_TEXT.room.orPracticeBot}</p>
          <Button variant="secondary" onClick={playAgainstBot}>
            <Bot className="size-5" />
            {UI_TEXT.room.playBot}
          </Button>
        </>
      }
    />
  );
}
