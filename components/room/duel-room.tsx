"use client";

import { useState } from "react";
import { DuelArena } from "@/components/duel/duel-arena";
import type { DuelPlayer } from "@/components/duel/duel-match";
import { useLobby } from "@/hooks/use-lobby";
import type { VocabularyEntry } from "@/lib/db/vocabulary";
import { ROOM_PATHS } from "@/lib/game/room";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { RoomLobby } from "./room-lobby";

type DuelRoomProps = {
  roomCode: string;
  languageCode: LanguageCode;
  vocabulary: VocabularyEntry[];
  player: DuelPlayer;
};

export function DuelRoom({
  roomCode,
  languageCode,
  vocabulary,
  player,
}: DuelRoomProps) {
  const lobby = useLobby({ roomCode, self: player });
  const [botOpponent, setBotOpponent] = useState<DuelPlayer | null>(null);

  const friendOpponent: DuelPlayer | null =
    lobby.isEveryoneReady && lobby.opponent
      ? { ...lobby.opponent, isBot: false }
      : null;
  const opponent = botOpponent ?? friendOpponent;

  if (opponent) {
    return (
      <DuelArena
        languageCode={languageCode}
        vocabulary={vocabulary}
        player={player}
        opponent={opponent}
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
      onPlayBot={() =>
        setBotOpponent({
          id: `bot-${roomCode}`,
          name: UI_TEXT.duel.practiceBotName,
          level: player.level,
          isBot: true,
        })
      }
    />
  );
}
