"use client";

import { Check, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { OutfitStill } from "@/components/nusa/outfit-still";
import type { LobbySeat } from "@/hooks/use-lobby-bot";
import { useLobbyMascotPose } from "@/hooks/use-lobby-mascot-pose";
import { DEFAULT_OUTFIT } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.room;

// Selebar mungkin tanpa menabrak kartu kode di kiri dan tombol di kanan bawah pada tiap breakpoint.
const MASCOT_WIDTH_CLASS = "w-36 sm:w-48 lg:w-40 xl:w-52 2xl:w-60";
const MASCOT_SIZES =
  "(min-width: 1536px) 240px, (min-width: 1280px) 208px, (min-width: 1024px) 160px, (min-width: 640px) 192px, 144px";

type LobbyMascotProps = {
  seat: LobbySeat;
  label: string;
  partnerId: string | null;
  /** Maskot di sisi kanan dicerminkan supaya kedua maskot saling berhadapan. */
  isFacingLeft: boolean;
};

export function LobbyMascot({
  seat,
  label,
  partnerId,
  isFacingLeft,
}: LobbyMascotProps) {
  const { pose, reactionKey } = useLobbyMascotPose({
    isReady: seat.isReady,
    partnerId,
  });

  return (
    <li className={`flex flex-col items-center gap-2 ${MASCOT_WIDTH_CLASS}`}>
      <PlayerTag name={label} isReady={seat.isReady} />
      <div className="relative w-full">
        <ExpressiveNusa
          outfit={seat.outfit}
          pose={pose}
          reactionKey={reactionKey}
          className={`w-full ${isFacingLeft ? "-scale-x-100" : ""}`}
        />
        <GroundShadow />
      </div>
    </li>
  );
}

// Tempat teman yang masih kosong: siluet Nusa dengan tombol + untuk membuka pop up undangan.
export function EmptySeat({ onInvite }: { onInvite: () => void }) {
  return (
    <li className={`flex flex-col items-center gap-2 ${MASCOT_WIDTH_CLASS}`}>
      <p className="rounded-2xl bg-card/90 px-3 py-1.5 text-center text-sm font-semibold text-muted shadow-card">
        {text.waitingForFriend}
      </p>
      <div className="relative w-full">
        <OutfitStill
          outfit={DEFAULT_OUTFIT}
          sizes={MASCOT_SIZES}
          className="w-full -scale-x-100 opacity-35 brightness-0"
        />
        <button
          type="button"
          aria-label={text.inviteFriend}
          onClick={onInvite}
          className="absolute top-1/2 left-1/2 grid size-14 -translate-1/2 cursor-pointer place-items-center rounded-full border-4 border-card bg-gold text-heading shadow-button transition hover:bg-gold-light active:shadow-none motion-safe:animate-pulse"
        >
          <Plus className="size-7" strokeWidth={3} />
        </button>
        <GroundShadow />
      </div>
    </li>
  );
}

function GroundShadow() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-x-[15%] -bottom-1 -z-10 h-4 rounded-[50%] bg-heading/25 blur-[2px]"
    />
  );
}

function PlayerTag({ name, isReady }: { name: string; isReady: boolean }) {
  return (
    <div className="flex max-w-full flex-col items-center gap-1 rounded-2xl bg-card/90 px-3 py-1.5 text-center shadow-card">
      <span className="max-w-full truncate text-sm font-bold">{name}</span>
      <ReadyBadge isReady={isReady}>
        {isReady ? text.ready : text.notReady}
      </ReadyBadge>
    </div>
  );
}

function ReadyBadge({
  isReady,
  children,
}: {
  isReady: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-extrabold ${isReady ? "bg-success-tint text-success" : "bg-surface-strong text-muted"}`}
    >
      {isReady && <Check className="size-3.5" />}
      {children}
    </span>
  );
}
