"use client";

import { ArrowLeft } from "lucide-react";
import { useState, type ReactNode } from "react";
import { GameTourButton } from "@/components/guide/game-tour-button";
import { GameTourOverlay } from "@/components/guide/game-tour-overlay";
import type { NusaOutfit as TourOutfit } from "@/components/nusa/rigs";
import { Ribbon } from "@/components/ui/ribbon";
import { useDepartingSeat } from "@/hooks/use-departing-seat";
import { useGameTour } from "@/hooks/use-game-tour";
import { useGateNavigation } from "@/hooks/use-gate-navigation";
import { useGateEntrance } from "@/hooks/use-gate-transition";
import type { Lobby } from "@/hooks/use-lobby";
import { useLobbyBot, type LobbySeat } from "@/hooks/use-lobby-bot";
import type { LobbyIdentity } from "@/lib/adapters/realtime";
import type { GameTourTargetId } from "@/lib/game-tour";
import { canLandAsMascot } from "@/lib/gate-assets";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { LobbyActions } from "./lobby-actions";
import { LobbyLandscape } from "./lobby-landscape";
import { InviteDialog } from "./invite-dialog";
import { EmptySeat, LeavingSeat, LobbyMascot } from "./lobby-mascot";
import { RoomCodeCard } from "./room-code-card";
import { gateEntranceClass } from "./gate-entrance";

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
  /** Halaman asal sebelum masuk ruang tunggu (Main). */
  backHref: string;
  /** Ruang Peran mengatur sendiri ruang tunggunya lewat tombol Bahasa dan Mode; Adu Kosakata memakai bawaan. */
  custom?: RoomLobbyCustomization;
};

/** Bagian ruang tunggu yang diganti Ruang Peran sesuai mode main yang dipilih. */
export type RoomLobbyCustomization = {
  /** Panel kiri pengganti kartu Kode Room (mode Solo dan Matchmaking). */
  sidePanel?: ReactNode;
  /** Kursi partner saat belum ada teman maupun bot, misalnya pencarian partner acak. */
  emptySeat?: ReactNode;
  /** Bot selalu duduk di kursi partner (Mode Solo). */
  hasFixedBot: boolean;
  botName?: string;
  /** Tombol di atas tombol Siap, pengganti Tambah bot. */
  controls: ReactNode;
  /** Tombol kecil di pojok kiri bawah. */
  cornerAction?: ReactNode;
  /** Tombol Siap dengan aksi dan label sendiri, misalnya mulai mencari partner. */
  ready?: { label: string; isActive: boolean; onClick: () => void };
  status?: string | null;
  /** Langkah tur yang sasarannya sedang tidak tampil, misalnya Kode Room di luar mode Sama Teman. */
  tourUnavailableTargets?: GameTourTargetId[];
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
  backHref,
  custom,
}: RoomLobbyProps) {
  const entrance = useGateEntrance();
  const gate = useGateNavigation(languageCode);
  const tour = useGameTour({
    learnerId: self.id,
    context: tourContext,
    // Tur pertama menunggu gerbang keluar layar supaya tidak tertutup gerbang.
    canAutoStart: entrance !== "waiting",
    unavailableTargets: custom?.tourUnavailableTargets,
  });
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const hasFriend = lobby.opponent !== null;
  const { bot, addBot, removeBot } = useLobbyBot({
    languageCode,
    hasFriend,
    isSelfReady: lobby.isSelfReady,
    isFixed: custom?.hasFixedBot ?? false,
    name: custom?.botName,
    onStartWithBot,
  });
  const selfSeat: LobbySeat = { ...self, isReady: lobby.isSelfReady };
  const partner: LobbySeat | null = lobby.opponent ?? bot;
  const departingPartner = useDepartingSeat(partner);

  return (
    <main
      className="relative isolate min-h-dvh w-full overflow-x-clip"
      data-gate-entrance={entrance}
    >
      <LobbyLandscape languageCode={languageCode} />
      <div
        className={`mx-auto grid min-h-dvh w-full max-w-6xl ${custom?.cornerAction ? "grid-rows-[auto_auto_auto_1fr]" : "grid-rows-[auto_auto_1fr]"} gap-5 px-4 pt-6 pb-32 lg:grid-cols-[minmax(0,22rem)_1fr] xl:grid-cols-[minmax(0,26rem)_1fr] lg:grid-rows-[auto_1fr] lg:gap-8 lg:px-8 lg:pb-[5vh]`}
      >
        <header className="flex items-center justify-between gap-3 lg:col-span-2">
          <div className="flex min-w-0 items-center gap-3">
            {/* Kembali lewat Gerbang Nusantara, kebalikan dari saat masuk ruang tunggu. */}
            <button
              type="button"
              aria-label={text.back}
              aria-disabled={gate.isBusy}
              onClick={() => gate.returnThroughGate(backHref)}
              className={`inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-card/95 px-4 text-sm font-extrabold text-primary shadow-[0_4px_0_var(--color-heading)] transition hover:bg-highlight active:translate-y-0.5 active:shadow-none ${gate.isBusy ? "translate-y-0.5 shadow-none" : ""} ${gateEntranceClass("roomCode")}`}
            >
              <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
              <span className="max-sm:sr-only">{text.back}</span>
            </button>
            <h1 className={gateEntranceClass("roomCode")}>
              <Ribbon size="large">{text.heading}</Ribbon>
            </h1>
          </div>
          <GameTourButton
            onClick={tour.replay}
            className={`min-h-12 border-solid! border-card! bg-card/95! px-4! text-sm shadow-[0_4px_0_var(--color-heading)] ${gateEntranceClass("guide")}`}
          />
        </header>
        {/* Di HP dan tablet tombol pojok mengisi baris sendiri di bawah header agar tidak menabrak panel; di desktop tombolnya fixed di pojok kiri bawah. */}
        {custom?.cornerAction}
        {custom?.sidePanel ?? (
          <RoomCodeCard
            roomCode={roomCode}
            invite={!hasFriend ? invite : null}
            className={gateEntranceClass("roomCode")}
          />
        )}
        {/* Jarak bawah halaman menaruh kaki maskot di tanah lapang pemandangan, yang ditambatkan ke tepi bawah layar. */}
        <section className="flex items-end justify-center lg:justify-start">
          <h2 className="sr-only">{text.playersHeading}</h2>
          <ul
            aria-live="polite"
            className="relative flex items-end gap-4 sm:gap-10 lg:gap-6"
          >
            <LobbyMascot
              seat={selfSeat}
              label={text.you(self.name)}
              partnerId={partner?.id ?? null}
              isFacingLeft={false}
              greetsOnJoin={entrance === "shown"}
              isGateLanding={
                entrance !== "shown" && canLandAsMascot(self.outfit)
              }
            />
            {partner ? (
              <LobbyMascot
                key={partner.id}
                seat={partner}
                label={partner.name}
                partnerId={self.id}
                isFacingLeft
                arrivesWalking
              />
            ) : (
              (custom?.emptySeat ?? (
                <EmptySeat onInvite={() => setIsInviteOpen(true)} />
              ))
            )}
            {departingPartner && (
              <LeavingSeat key={departingPartner.id} seat={departingPartner} />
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
        controls={custom?.controls}
        ready={custom?.ready}
        status={custom?.status}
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
