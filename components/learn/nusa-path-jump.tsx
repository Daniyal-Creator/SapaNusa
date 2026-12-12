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
import { type HopFacing, PATH_JUMP_DURATION_MS } from "./path-geometry";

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

type JumpPhase = "jumping" | "handoff" | "settled";

function getInitialPhase(hopCount: number): JumpPhase {
  return hopCount > 0 && !prefersReducedMotion() ? "jumping" : "settled";
}

type NusaPathJumpProps = {
  outfit: NusaOutfit;
  mood: NusaMood;
  facing: HopFacing;
  /** Komponen dipasang ulang lewat key setiap lompatan; 0 berarti belum pernah melompat. */
  hopCount: number;
};

export function NusaPathJump({
  outfit,
  mood,
  facing,
  hopCount,
}: NusaPathJumpProps) {
  const [phase, setPhase] = useState(() => getInitialPhase(hopCount));

  // Gambar pose dimuat sejak Nusa diam, supaya lompatan pertama tidak menunggu unduhan.
  for (const pose of PATH_JUMP_POSES) {
    preload(getLayerSrc(outfit, pose), { as: "image" });
  }

  // Nusa biasa baru dipasang setelah mendarat, agar ekspresinya (misalnya lompat senang) dimulai sesudah lompatan.
  useEffect(() => {
    const handoffTimeoutId = setTimeout(
      () =>
        setPhase((current) => (current === "jumping" ? "handoff" : current)),
      PATH_JUMP_DURATION_MS,
    );
    const settleTimeoutId = setTimeout(
      () => setPhase("settled"),
      PATH_JUMP_DURATION_MS + HANDOFF_FADE_MS,
    );
    return () => {
      clearTimeout(handoffTimeoutId);
      clearTimeout(settleTimeoutId);
    };
  }, []);

  if (phase === "jumping") {
    return (
      <JumpStage outfit={outfit} facing={facing} hasArc>
        <div
          className={`absolute inset-0 ${styles.body}`}
          style={{ animationDuration: `${PATH_JUMP_DURATION_MS}ms` }}
        >
          <PoseSequence
            outfit={outfit}
            frames={JUMP_FRAMES}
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
    return restingNusa;
  }

  return (
    <div className="relative w-full">
      {restingNusa}
      <div className="absolute inset-0">
        <JumpStage outfit={outfit} facing={facing} hasArc={false}>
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
  facing: HopFacing;
  /** Hanya saat melompat; saat serah terima ke Nusa biasa pose sudah di tanah. */
  hasArc: boolean;
  children: ReactNode;
};

function JumpStage({ outfit, facing, hasArc, children }: JumpStageProps) {
  return (
    <div
      className={`relative w-full ${hasArc ? styles.arc : ""}`}
      style={{
        aspectRatio: NUSA_RIGS[outfit].aspectRatio,
        animationDuration: `${PATH_JUMP_DURATION_MS}ms`,
      }}
    >
      <div
        className={`absolute bottom-0 left-1/2 -translate-x-1/2 ${facing === "left" ? "-scale-x-100" : ""}`}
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
