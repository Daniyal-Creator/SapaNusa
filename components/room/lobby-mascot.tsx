"use client";

import { Check, Plus, Shuffle } from "lucide-react";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { GATE_LANDING_ATTRIBUTE } from "@/components/gate-transition/gate-jumper";
import { OutfitStill } from "@/components/nusa/outfit-still";
import {
  getWalkFrameSrc,
  type NusaOutfit as WalkSpriteOutfit,
  WALK_FRAME_COUNT,
} from "@/components/nusa/rigs";
import { SEAT_LEAVE_DURATION_MS } from "@/hooks/use-departing-seat";
import type { LobbySeat } from "@/hooks/use-lobby-bot";
import { useWalkFrame, useWalkIn } from "@/hooks/use-walk-in";
import { useLobbyMascotPose } from "@/hooks/use-lobby-mascot-pose";
import type { CssVariables } from "@/lib/css-variables";
import { DEFAULT_OUTFIT, type NusaOutfit } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";
import { gateEntranceClass } from "./gate-entrance";
import styles from "./lobby-mascot.module.css";
import searchStyles from "./roleplay-lobby.module.css";

const text = UI_TEXT.room;

// Selebar mungkin tanpa menabrak kartu kode di kiri dan tombol di kanan bawah pada tiap breakpoint.
const MASCOT_WIDTH_CLASS = "w-36 sm:w-48 lg:w-40 xl:w-52 2xl:w-60";
// Teman atau bot berjalan masuk selama ini (dalam beberapa langkah) sebelum melambai.
const WALK_IN_DURATION_MS = 2100;
const WALK_STEP_COUNT = 6;
const WALK_IN_STYLE: CssVariables = {
  "--walk-duration": `${WALK_IN_DURATION_MS}ms`,
  "--step-count": String(WALK_STEP_COUNT),
};
// Frame jalan dari ilustrator (sama dengan Nusa di peta Ruang Peran) baru ada untuk busana Jawa dan
// Sunda; busana lain bergeser sambil melangkah naik-turun.
const WALK_SPRITE_OUTFITS: Partial<Record<NusaOutfit, WalkSpriteOutfit>> = {
  jawa: "jv",
  sunda: "su",
};
// Tinggi tubuh di frame jalan sedikit lebih pendek daripada di gambar diam, seperti di peta.
const WALK_SPRITE_HEIGHT_CLASS = "h-[98.5%]";

const LEAVE_STYLE: CssVariables = {
  "--leave-duration": `${SEAT_LEAVE_DURATION_MS}ms`,
};

const MASCOT_SIZES =
  "(min-width: 1536px) 240px, (min-width: 1280px) 208px, (min-width: 1024px) 160px, (min-width: 640px) 192px, 144px";

type LobbyMascotProps = {
  seat: LobbySeat;
  label: string;
  partnerId: string | null;
  /** Maskot di sisi kanan dicerminkan supaya kedua maskot saling berhadapan. */
  isFacingLeft: boolean;
  /** Melambai saat masuk; dimatikan bila datang lewat Gerbang Nusantara, yang menurunkan Nusa dalam pose idle. */
  greetsOnJoin?: boolean;
  /** Nusa yang melompat masuk lewat gerbang mendarat di sini, jadi maskot ini muncul tanpa animasi masuk. */
  isGateLanding?: boolean;
  /** Teman atau bot yang baru bergabung berjalan masuk dari tepi kanan layar, lalu melambai. */
  arrivesWalking?: boolean;
};

export function LobbyMascot({
  seat,
  label,
  partnerId,
  isFacingLeft,
  greetsOnJoin = true,
  isGateLanding = false,
  arrivesWalking = false,
}: LobbyMascotProps) {
  const isWalking = useWalkIn(arrivesWalking, WALK_IN_DURATION_MS);
  const walkSprite = WALK_SPRITE_OUTFITS[seat.outfit];
  const { pose, reactionKey } = useLobbyMascotPose(
    { isReady: seat.isReady, partnerId },
    greetsOnJoin,
    isWalking ? WALK_IN_DURATION_MS : 0,
  );

  return (
    <li
      className={`flex flex-col items-center gap-2 ${MASCOT_WIDTH_CLASS} ${isWalking ? styles.walkIn : ""}`}
      style={isWalking ? WALK_IN_STYLE : undefined}
    >
      <div className={gateEntranceClass("players")}>
        <PlayerTag name={label} isReady={seat.isReady} />
      </div>
      <div
        {...(isGateLanding && { [GATE_LANDING_ATTRIBUTE]: seat.outfit })}
        className={`relative w-full ${isGateLanding ? "gate-landing" : gateEntranceClass("players")}`}
      >
        <div
          className={`${isWalking && !walkSprite ? styles.walkStep : ""} ${isWalking && walkSprite ? "opacity-0" : ""}`}
        >
          <ExpressiveNusa
            outfit={seat.outfit}
            pose={pose}
            reactionKey={reactionKey}
            className={`w-full ${isFacingLeft ? "-scale-x-100" : ""}`}
          />
        </div>
        {isWalking && walkSprite && (
          <WalkingSprite outfit={walkSprite} isFacingLeft={isFacingLeft} />
        )}
        <GroundShadow />
      </div>
    </li>
  );
}

// Frame jalan diputar selama maskot berjalan masuk, lalu digantikan Nusa yang bisa berekspresi.
function WalkingSprite({
  outfit,
  isFacingLeft,
}: {
  outfit: WalkSpriteOutfit;
  isFacingLeft: boolean;
}) {
  const frameIndex = useWalkFrame(WALK_FRAME_COUNT);
  // Semua frame dimuat sejak awal supaya tidak ada frame kosong di tengah langkah.
  for (let index = 0; index < WALK_FRAME_COUNT; index += 1) {
    preload(getWalkFrameSrc(outfit, index), { as: "image" });
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- frame berganti tiap 90 ms; tanpa optimasi gambar Next supaya tidak berkedip.
    <img
      src={getWalkFrameSrc(outfit, frameIndex)}
      alt=""
      aria-hidden="true"
      // Frame digambar menghadap kanan; dibalik saat berjalan ke kiri.
      className={`absolute bottom-0 left-1/2 w-auto -translate-x-1/2 ${WALK_SPRITE_HEIGHT_CLASS} ${isFacingLeft ? "-scale-x-100" : ""}`}
    />
  );
}

// Tempat teman yang masih kosong: siluet Nusa dengan tombol + untuk membuka pop up undangan.
export function EmptySeat({ onInvite }: { onInvite: () => void }) {
  return (
    <li
      className={`flex flex-col items-center gap-2 ${MASCOT_WIDTH_CLASS} ${gateEntranceClass("players")}`}
    >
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

// Kursi partner acak Ruang Peran (mode Matchmaking): siluet dengan tanda tanya, berdenyut seperti radar
// selama partner dicari.
export function PartnerSearchSeat({ isSearching }: { isSearching: boolean }) {
  const label = isSearching
    ? UI_TEXT.roleplayLobby.searchingSeat
    : UI_TEXT.roleplayLobby.searchSeat;
  return (
    <li
      className={`flex flex-col items-center gap-2 ${MASCOT_WIDTH_CLASS} ${gateEntranceClass("players")}`}
    >
      <p
        aria-live="polite"
        className="rounded-2xl bg-card/90 px-3 py-1.5 text-center text-sm font-semibold text-muted shadow-card"
      >
        {label}
      </p>
      <div className="relative w-full">
        {isSearching && (
          <span aria-hidden="true">
            <span className={searchStyles.radar} />
            <span className={searchStyles.radar} />
            <span className={searchStyles.radar} />
          </span>
        )}
        <OutfitStill
          outfit={DEFAULT_OUTFIT}
          sizes={MASCOT_SIZES}
          className="w-full -scale-x-100 opacity-35 brightness-0"
        />
        <span
          aria-hidden="true"
          className={`absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center rounded-full border-4 border-card font-heading text-3xl font-extrabold shadow-button ${isSearching ? `bg-gold text-heading ${searchStyles.questionBob}` : "bg-card text-primary"}`}
        >
          {isSearching ? "?" : <Shuffle className="size-7" strokeWidth={3} />}
        </span>
        <GroundShadow />
      </div>
    </li>
  );
}

// Pemain atau bot yang keluar: asap menutupinya, ia menghilang, lalu asap terbelah. Berada di atas tempat
// teman (kosong atau sudah diisi yang lain) sampai animasinya selesai. Hiasan saja.
export function LeavingSeat({ seat }: { seat: LobbySeat }) {
  return (
    <li
      aria-hidden="true"
      className={`${styles.leaving} ${MASCOT_WIDTH_CLASS}`}
      style={LEAVE_STYLE}
    >
      <OutfitStill
        outfit={seat.outfit}
        sizes={MASCOT_SIZES}
        className={`w-full -scale-x-100 ${styles.vanish}`}
      />
      <SmokeHalf className={styles.smokeLeft} />
      <SmokeHalf className={styles.smokeRight} />
    </li>
  );
}

const SMOKE_PUFF_COUNT = 4;

function SmokeHalf({ className }: { className: string }) {
  return (
    <span className={`${styles.smokeHalf} ${className}`}>
      {Array.from({ length: SMOKE_PUFF_COUNT }, (_, index) => (
        <span key={index} className={styles.puff} />
      ))}
    </span>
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
