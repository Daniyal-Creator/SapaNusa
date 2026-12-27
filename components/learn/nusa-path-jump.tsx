"use client";

import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { preload } from "react-dom";
import { Nusa } from "@/components/nusa/nusa";
import { type PoseFrame, PoseSequence } from "@/components/nusa/pose-sequence";
import {
  getLayerSrc,
  NUSA_RIGS,
  type NusaMood,
  type NusaOutfit,
  PATH_JUMP_POSES,
  type PathJumpPose,
} from "@/components/nusa/rigs";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import styles from "./nusa-path-jump.module.css";
import {
  getHopDurationMs,
  type HopFacing,
  type HopKind,
  PATH_JUMP_DURATION_MS,
} from "./path-geometry";

// Kanvas gambar lompatan lebih lebar dan tinggi dari kotak Nusa; lebar ini membuat tinggi Nusa berdiri sama dengan rig biasa.
const JUMP_CANVAS_ASPECT_RATIO = "550 / 650";
const JUMP_CANVAS_WIDTH = "126.5%";

const FRAME_FADE_IN_MS = 80;
const HANDOFF_FADE_MS = 220;

// Ancang-ancang dan mendarat ditahan lebih lama dari pose di udara supaya mata sempat menangkap gerakannya.
const JUMP_FRAMES: PoseFrame<PathJumpPose>[] = [
  { pose: "jump-stand", showAtMs: 0 },
  { pose: "jump-windup", showAtMs: 110 },
  { pose: "jump-leap", showAtMs: 330 },
  { pose: "jump-apex", showAtMs: 480 },
  { pose: "jump-fall", showAtMs: 630 },
  { pose: "jump-land", showAtMs: 780 },
  { pose: "jump-stand", showAtMs: 950 },
];

/** Jadwal pose ikut melambat atau mempercepat sesuai lama lompatannya. */
function getJumpFrames(durationMs: number): PoseFrame<PathJumpPose>[] {
  return JUMP_FRAMES.map(({ pose, showAtMs }) => ({
    pose,
    showAtMs: (showAtMs * durationMs) / PATH_JUMP_DURATION_MS,
  }));
}

type JumpPhase = "jumping" | "handoff" | "settled";

/** Arah hadap Nusa di jalur tegak (layar sempit) dan jalur mendatar (mulai `lg`). */
export type ResponsiveFacing = { compact: HopFacing; wide: HopFacing };

const COMPACT_FACING_CLASSES: Record<HopFacing, string> = {
  left: "-scale-x-100",
  right: "scale-x-100",
};

const WIDE_FACING_CLASSES: Record<HopFacing, string> = {
  left: "lg:-scale-x-100",
  right: "lg:scale-x-100",
};

function shouldPlayTravelJump(hopCount: number, hopKind: HopKind): boolean {
  return hopCount > 0 && hopKind !== "in-place" && !prefersReducedMotion();
}

function getInitialPhase(hopCount: number, hopKind: HopKind): JumpPhase {
  return shouldPlayTravelJump(hopCount, hopKind) ? "jumping" : "settled";
}

type NusaPathJumpProps = {
  outfit: NusaOutfit;
  mood: NusaMood;
  facing: ResponsiveFacing;
  /** Komponen dipasang ulang lewat key setiap lompatan; 0 berarti belum pernah melompat. */
  hopCount: number;
  /** "travel" dan "cross-unit" memakai animasi berpindah pijakan; "in-place" cukup lompat di pijakan yang sama. */
  hopKind: HopKind;
};

export function NusaPathJump({
  outfit,
  mood,
  facing,
  hopCount,
  hopKind,
}: NusaPathJumpProps) {
  const durationMs = getHopDurationMs(hopKind);
  const [phase, setPhase] = useState(() => getInitialPhase(hopCount, hopKind));

  // Gambar pose dimuat sejak Nusa diam, supaya lompatan pertama tidak menunggu unduhan.
  for (const pose of PATH_JUMP_POSES) {
    preload(getLayerSrc(outfit, pose), { as: "image" });
  }

  // Nusa biasa baru dipasang setelah mendarat, agar ekspresinya (misalnya lompat senang) dimulai sesudah lompatan.
  useEffect(() => {
    if (!shouldPlayTravelJump(hopCount, hopKind)) return;

    const handoffTimeoutId = setTimeout(
      () =>
        setPhase((current) => (current === "jumping" ? "handoff" : current)),
      durationMs,
    );
    const settleTimeoutId = setTimeout(
      () => setPhase("settled"),
      durationMs + HANDOFF_FADE_MS,
    );
    return () => {
      clearTimeout(handoffTimeoutId);
      clearTimeout(settleTimeoutId);
    };
  }, [hopCount, hopKind, durationMs]);

  if (phase === "jumping") {
    return (
      <JumpStage outfit={outfit} facing={facing} arcDurationMs={durationMs}>
        <div
          className={`absolute inset-0 ${styles.body}`}
          style={{ animationDuration: `${durationMs}ms` }}
        >
          <PoseSequence
            outfit={outfit}
            frames={getJumpFrames(durationMs)}
            fadeInMs={FRAME_FADE_IN_MS}
          />
        </div>
      </JumpStage>
    );
  }

  const restingNusa = (
    <Nusa
      outfit={outfit}
      mood={mood}
      isInteractive={false}
      className="w-full"
    />
  );

  if (phase === "settled") {
    if (hopCount > 0 && hopKind === "in-place") {
      return <div className="motion-safe:animate-nusa-hop">{restingNusa}</div>;
    }
    return restingNusa;
  }

  return (
    <div className="relative w-full">
      {restingNusa}
      <div className="absolute inset-0">
        <JumpStage outfit={outfit} facing={facing}>
          <PoseImage
            outfit={outfit}
            pose="jump-stand"
            className={styles.handoff}
            style={{ animationDuration: `${HANDOFF_FADE_MS}ms` }}
          />
        </JumpStage>
      </div>
    </div>
  );
}

type JumpStageProps = {
  outfit: NusaOutfit;
  facing: ResponsiveFacing;
  /** Lama lengkung lompatan, hanya saat melompat; saat serah terima ke Nusa biasa pose sudah di tanah. */
  arcDurationMs?: number;
  children: ReactNode;
};

function JumpStage({
  outfit,
  facing,
  arcDurationMs,
  children,
}: JumpStageProps) {
  return (
    <div
      className={`relative w-full ${arcDurationMs ? styles.arc : ""}`}
      style={{
        aspectRatio: NUSA_RIGS[outfit].aspectRatio,
        ...(arcDurationMs && { animationDuration: `${arcDurationMs}ms` }),
      }}
    >
      <div
        className={`absolute bottom-0 left-1/2 -translate-x-1/2 ${COMPACT_FACING_CLASSES[facing.compact]} ${WIDE_FACING_CLASSES[facing.wide]}`}
        style={{
          aspectRatio: JUMP_CANVAS_ASPECT_RATIO,
          width: JUMP_CANVAS_WIDTH,
        }}
      >
        {children}
      </div>
    </div>
  );
}

type PoseImageProps = {
  outfit: NusaOutfit;
  pose: PathJumpPose;
  className: string;
  style: CSSProperties;
};

function PoseImage({ outfit, pose, className, style }: PoseImageProps) {
  return (
    <span
      className={`absolute inset-0 bg-contain bg-bottom bg-no-repeat ${className}`}
      style={{ ...style, backgroundImage: `url(${getLayerSrc(outfit, pose)})` }}
    />
  );
}
