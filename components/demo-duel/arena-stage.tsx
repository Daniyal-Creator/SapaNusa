import { UserRound } from "lucide-react";
import Image from "next/image";
import {
  getNusaPoseSource,
  NUSA_POSES,
  type ArenaClash,
  type NusaPose,
} from "@/lib/game/demo-arena";
import { UI_TEXT } from "@/lib/ui-text";
import { ArenaHitMarker } from "./arena-hit-marker";
import styles from "./demo-arena.module.css";

const text = UI_TEXT.demoDuel;

const STAGE_ART = {
  stoneLeft: "/demo-duel/arena/alas-kiri.webp",
  stoneRight: "/demo-duel/arena/alas-kanan.webp",
  boardPlayer: "/demo-duel/arena/papan-kamu.webp",
  boardNusa: "/demo-duel/arena/papan-nusa.webp",
} as const;
const STONE_SIZE = { width: 640, height: 201 } as const;
const BOARD_SIZE = { width: 400, height: 87 } as const;
const POSE_SIZE = { width: 520, height: 590 } as const;
const STAGE_IMAGE_SIZES = "22rem";
const MINI_NUSA_SIZES = "6rem";

type FighterMotion = "breathing" | "lunging" | "shaking" | "jumping";

const POSE_MOTION: Record<NusaPose, FighterMotion> = {
  mikir: "breathing",
  nyerang: "lunging",
  kena: "shaking",
  menang: "jumping",
  kalah: "breathing",
};

function getPlayerMotion(clash: ArenaClash): FighterMotion {
  if (clash.isPlayerHit) return "shaking";
  return clash.attacker === "player" ? "lunging" : "breathing";
}

/** Kelima pose dimuat sekaligus dan ditumpuk, supaya ganti pose tidak berkedip menunggu unduhan. */
function NusaPoseStack({ pose, sizes }: { pose: NusaPose; sizes: string }) {
  return (
    <span className="grid">
      {NUSA_POSES.map((candidate) => (
        <Image
          key={candidate}
          src={getNusaPoseSource(candidate)}
          alt={candidate === pose ? text.arena.nusaPose[candidate] : ""}
          aria-hidden={candidate !== pose}
          width={POSE_SIZE.width}
          height={POSE_SIZE.height}
          sizes={sizes}
          loading="eager"
          className={`col-start-1 row-start-1 h-auto w-full ${candidate === pose ? "" : "invisible"}`}
        />
      ))}
    </span>
  );
}

export function NusaBubble({
  status,
  className = "",
}: {
  status: string;
  className?: string;
}) {
  return (
    <p
      aria-live="polite"
      className={`${styles.bubble} px-3 py-1.5 text-sm font-bold text-heading ${className}`}
    >
      {status}
    </p>
  );
}

type StageProps = {
  roundKey: number;
  clash: ArenaClash;
  className?: string;
};

export function PlayerStage({ roundKey, clash, className = "" }: StageProps) {
  return (
    <div className={`${styles.stage} ${className}`}>
      <span
        key={`player-${roundKey}-${getPlayerMotion(clash)}`}
        className={`${styles.fighter} ${styles.playerFighter} ${styles[getPlayerMotion(clash)]}`}
      >
        <span
          role="img"
          aria-label={text.arena.playerAvatar}
          className="flex aspect-square w-full items-end justify-center overflow-hidden rounded-full border-6 border-gold bg-surface-strong shadow-popup ring-4 ring-card"
        >
          <UserRound
            aria-hidden
            strokeWidth={1.5}
            className="-mb-[12%] size-[95%] fill-bronze-light text-bronze"
          />
        </span>
        {clash.isPlayerHit && (
          <ArenaHitMarker word={text.arena.hitBurst.player} />
        )}
      </span>
      <Image
        src={STAGE_ART.stoneLeft}
        alt=""
        width={STONE_SIZE.width}
        height={STONE_SIZE.height}
        sizes={STAGE_IMAGE_SIZES}
        className={styles.stone}
      />
      <Image
        src={STAGE_ART.boardPlayer}
        alt=""
        width={BOARD_SIZE.width}
        height={BOARD_SIZE.height}
        sizes={STAGE_IMAGE_SIZES}
        className={styles.nameBoard}
      />
    </div>
  );
}

type NusaStageProps = StageProps & {
  pose: NusaPose;
  status: string;
};

export function NusaStage({
  roundKey,
  clash,
  pose,
  status,
  className = "",
}: NusaStageProps) {
  return (
    <div className={`${styles.stage} ${className}`}>
      <div className="absolute top-0 right-0 max-w-[70%]">
        <NusaBubble status={status} />
      </div>
      <span
        key={`nusa-${roundKey}-${pose}`}
        className={`${styles.fighter} ${styles.nusaFighter} ${styles[POSE_MOTION[pose]]}`}
      >
        <NusaPoseStack pose={pose} sizes={STAGE_IMAGE_SIZES} />
        {clash.isNusaHit && <ArenaHitMarker word={text.arena.hitBurst.nusa} />}
      </span>
      <Image
        src={STAGE_ART.stoneRight}
        alt=""
        width={STONE_SIZE.width}
        height={STONE_SIZE.height}
        sizes={STAGE_IMAGE_SIZES}
        className={styles.stone}
      />
      <Image
        src={STAGE_ART.boardNusa}
        alt=""
        width={BOARD_SIZE.width}
        height={BOARD_SIZE.height}
        sizes={STAGE_IMAGE_SIZES}
        className={styles.nameBoard}
      />
    </div>
  );
}

/** Di HP panggung samping dilepas; Nusa tampil kecil di atas kartu soal bersama gelembungnya. */
export function MiniNusa({
  roundKey,
  clash,
  pose,
  status,
  className = "",
}: NusaStageProps) {
  return (
    <div className={`flex items-end justify-center gap-2 ${className}`}>
      <span
        key={`mini-${roundKey}-${pose}`}
        className={`relative w-16 origin-bottom ${pose === "kena" ? styles.shaking : styles.breathing}`}
      >
        <NusaPoseStack pose={pose} sizes={MINI_NUSA_SIZES} />
        {clash.isNusaHit && (
          <ArenaHitMarker word={text.arena.hitBurst.nusa} isCompact />
        )}
      </span>
      <NusaBubble status={status} className="mb-6" />
    </div>
  );
}
