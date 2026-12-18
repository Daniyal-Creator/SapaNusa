"use client";

import { useState, type ReactNode } from "react";
import { GameTourButton } from "@/components/guide/game-tour-button";
import { GameTourOverlay } from "@/components/guide/game-tour-overlay";
import type { NusaOutfit as TourOutfit } from "@/components/nusa/rigs";
import { Ribbon } from "@/components/ui/ribbon";
import { useGameTour } from "@/hooks/use-game-tour";
import type { Lobby } from "@/hooks/use-lobby";
import { useLobbyBot, type LobbySeat } from "@/hooks/use-lobby-bot";
import type { LobbyIdentity } from "@/lib/adapters/realtime";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { LobbyActions } from "./lobby-actions";
import { LobbyLandscape } from "./lobby-landscape";
import { InviteDialog } from "./invite-dialog";
import { EmptySeat, LobbyMascot } from "./lobby-mascot";
import { RoomCodeCard } from "./room-code-card";

const text = UI_TEXT.room;

type RoomLobbyProps = {
  tourContext: "duel-lobby" | "roleplay-lobby";
  tourOutfit: TourOutfit;
  languageCode: LanguageCode;
  roomCode: string;
  invitePath: string;
  self: LobbyIdentity;
  lobby: Lobby;
  /** Hanya pembuat Room yang boleh menambah dan mengeluarkan bot. */
  isHost: boolean;
  /** Tombol Ajak Teman; hanya untuk pembuat Room yang masih menunggu pemain kedua. */
  invite?: ReactNode;
  /** Dipanggil saat pemain siap bersama bot: Bot Latihan di Adu Kosakata, latihan dengan AI di Ruang Peran. */
  onStartWithBot: () => void;
};

export function RoomLobby({
  tourContext,
  tourOutfit,
  languageCode,
  roomCode,
  invitePath,
  self,
  lobby,
  isHost,
  invite,
  onStartWithBot,
}: RoomLobbyProps) {
  const tour = useGameTour({
    learnerId: self.id,
    context: tourContext,
    canAutoStart: true,
  });
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const hasFriend = lobby.opponent !== null;
  const { bot, addBot, removeBot } = useLobbyBot({
    languageCode,
    hasFriend,
    isSelfReady: lobby.isSelfReady,
    onStartWithBot,
  });
  const selfSeat: LobbySeat = { ...self, isReady: lobby.isSelfReady };
  const partner: LobbySeat | null = lobby.opponent ?? bot;

  return (
    <main className="relative isolate min-h-dvh w-full">
      <LobbyLandscape languageCode={languageCode} />
      <div className="mx-auto grid min-h-dvh w-full max-w-6xl grid-rows-[auto_auto_1fr] gap-5 px-4 pt-6 pb-32 lg:grid-cols-[minmax(0,22rem)_1fr] xl:grid-cols-[minmax(0,26rem)_1fr] lg:grid-rows-[auto_1fr] lg:gap-8 lg:px-8 lg:pb-[5vh]">
        <header className="flex items-center justify-between gap-3 lg:col-span-2">
          <h1>
            <Ribbon size="large">{text.heading}</Ribbon>
          </h1>
          <GameTourButton
            onClick={tour.replay}
            className="min-h-12 border-solid! border-card! bg-card/95! px-4! text-sm shadow-[0_4px_0_var(--color-heading)]"
          />
        </header>
        <RoomCodeCard roomCode={roomCode} invite={!hasFriend ? invite : null} />
        {/* Jarak bawah halaman menaruh kaki maskot di tanah lapang pemandangan, yang ditambatkan ke tepi bawah layar. */}
        <section className="flex items-end justify-center lg:justify-start">
          <h2 className="sr-only">{text.playersHeading}</h2>
          <ul
            aria-live="polite"
            className="flex items-end gap-4 sm:gap-10 lg:gap-6"
          >
            <LobbyMascot
              seat={selfSeat}
              label={text.you(self.name)}
              partnerId={partner?.id ?? null}
              isFacingLeft={false}
            />
            {partner ? (
              <LobbyMascot
                key={partner.id}
                seat={partner}
                label={partner.name}
                partnerId={self.id}
                isFacingLeft
              />
            ) : (
              <EmptySeat onInvite={() => setIsInviteOpen(true)} />
            )}
          </ul>
        </section>
      </div>
      <LobbyActions
        isSelfReady={lobby.isSelfReady}
        hasBot={bot !== null}
        hasFriend={hasFriend}
        canAddBot={isHost}
        onToggleReady={lobby.toggleReady}
        onAddBot={addBot}
        onRemoveBot={removeBot}
      />
      <InviteDialog
        open={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        roomCode={roomCode}
        invitePath={invitePath}
      />
      <GameTourOverlay tour={tour} outfit={tourOutfit} />
    </main>
  );
}
